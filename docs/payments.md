# Private payment links (Paystack)

Journeys are paid the luxury way: a deposit (usually 30%), then the balance 60–90 days
before travel. There is no cart. Instead, the team creates a **private payment link** for a
specific client and amount in the Payments Studio and sends it to the client.

Everything runs on Paystack's hosted checkout. The site never sees card details and needs no
Paystack public key, database or SDK: just `fetch` against `https://api.paystack.co` and
`node:crypto`.

## How it works

1. **Studio** (`/studio/payments`, behind `STUDIO_PASSCODE`). Fill in the client, journey,
   payment type (Deposit, Balance, Full payment, Instalment or Additional payment), amount,
   currency, due date, booking reference and an optional note. The booking reference is filled in
   for a new booking (`WA-YYMMDD-XXXX`, Nairobi date plus four characters without look-alikes;
   staff can type their own). After a link is made, **Next payment for this booking** (also in
   Check a link) refills the client, journey, currency and the same reference, and moves a Deposit
   on to Balance, so a booking's payments always share one reference. The server seals all of it into
   an AES-256-GCM token (key derived from `PAYMENT_LINK_SECRET`) and returns `/pay/<token>`.
   Copy the link, share it on WhatsApp, or email it to the client from the Studio.
   The Studio only offers currencies Paystack will charge for the account (read from Paystack's
   `/balance`, cached 10 minutes): USD shows as "not switched on yet" until Paystack enables
   it, and the Studio refuses to create or email a link the client couldn't pay. A common
   misspelt email domain (gmail.con, gmial.com…) gets a one-click "Did you mean…?" fix.
2. **Pay page** (`/pay/<token>`). The client sees the details and **Pay securely**. Nobody can
   read or change the amount in the link without `PAYMENT_LINK_SECRET`. Links stop working 30
   days after their due date.
3. **Pay securely** (a Server Action). The server decrypts the token again, refuses a link that
   is already paid, creates a unique reference (`WA-2027-014-DEP-3F9A1C2B7E`), and initializes a
   Paystack transaction. The amount, currency, email, callback URL and **signed** metadata all
   come from the server. It then redirects to Paystack's `authorization_url`. The metadata's
   `cancel_action` sends a client who presses "Cancel payment" back to their payment page.
   KES amounts above KES 150,000 (Safaricom's M-Pesa limit per payment) open a card-only checkout
   (`channels: ["card"]`), so the client never picks a method that would fail. Smaller amounts
   offer every method ticked in the dashboard. Naming channels can switch on one that isn't ticked,
   so the code only ever names `card`.
   Coming back with the browser's Back button reloads the page, so the button never stays
   stuck on "Opening secure checkout…".
4. **Return page** (`/pay/<token>/complete`). Paystack sends the client back with
   `?reference=…`. The server verifies the reference with Paystack and checks status, amount,
   currency, link and metadata signature. It then shows success, pending or failed (with
   "Try again"). A pending page checks again by itself every 5 seconds for a minute. It sends
   no emails. While a page checks with Paystack, a branded loading screen shows; unexpected
   errors show a calm page with "Try again" instead of a technical one.
5. **Webhook** (`/api/paystack/webhook`). Paystack posts `charge.success`. The server checks
   `x-paystack-signature` (HMAC SHA512 of the raw body with the secret key, compared in
   constant time) and answers 200 straight away. After responding, it verifies the transaction
   with Paystack again, checks the signed metadata, amount and currency, and sends:
   - the **client receipt** (tried up to 3 times);
   - then the **internal notification** to `EMAIL_TO`. If the receipt couldn't be sent, the
     notification says so in its subject ("receipt NOT sent") and body, so the team can press
     **Resend receipt** in the Studio.

   Payment emails use their own SMTP connection with timeouts (8 s to connect, 20 s idle), so a
   slow mail server fails quickly instead of hanging. Passing failures are retried; a refused
   login or rejected address is not, and the Studio explains the cause in plain English.

**Why the metadata is signed.** Paystack checkouts started with a public key can carry any
metadata. A transaction therefore only counts as a payment for one of our links when:
- its metadata carries an HMAC made with a key derived from `PAYMENT_LINK_SECRET`;
- the amount and currency Paystack actually charged equal the signed ones.

**Already paid?** With no database, the pay page asks Paystack:
1. find the customer by email;
2. list their successful transactions;
3. look for one whose signed metadata matches this link.

**Logs** contain booking and Paystack references only, never names, emails or card details.

### The Studio's three tabs

- **Create link.** The form above, plus:
  - a live "Client pays: …" line under the amount;
  - a calculator that works out a deposit (or any percentage) from the trip total;
  - **Copy**, **WhatsApp** and **Email link to client** buttons on the new link.

  Every link email is also sent (Bcc) to `EMAIL_TO`, so the team inbox keeps a record of each
  link sent and when.
- **Payments.** Every payment made through a payment link, newest first, read live from
  Paystack. Only transactions with valid signed metadata are listed.
  - Search by booking reference, client name or Paystack reference among recent payments, or
    by client email for that client's whole history. The total received is shown, so searching
    a booking reference tells you what that booking has paid so far.
  - Tick "Include unfinished attempts" to also see checkouts that were started but not
    completed.
  - **Resend receipt** re-verifies the payment with Paystack and emails the client receipt
    again.
- **Check a link.** Paste any link you've sent to see its details and whether it has been paid.
  If it hasn't, send a **reminder** by email or WhatsApp. Reminders, and link emails generally,
  are refused when Paystack shows the link as already paid.

**Not possible without a database:**
- a list of links that were sent but never opened (use the Bcc copies in the team inbox);
- cancelling one link before it expires.

### Files

| Path | What it does |
| --- | --- |
| `src/lib/payments/config.ts` | Env handling, `PAYMENTS_ENABLED` gate, live-key refusal, base URL |
| `src/lib/payments/link-token.ts` | Encrypted link tokens and expiry |
| `src/lib/payments/checkout.ts` | References, signed metadata, `assessTransaction`, "already paid" lookup |
| `src/lib/payments/paystack.ts` | Paystack API client and webhook signature check |
| `src/lib/payments/emails.ts` | Payment-link, receipt and internal notification emails (via `src/lib/mailer.ts`) |
| `src/lib/payments/link-form.ts` | Studio form validation |
| `src/lib/payments/studio-auth.ts` | Passcode check and signed Studio cookie |
| `src/app/studio/…`, `src/app/pay/…`, `src/app/api/paystack/webhook/route.ts` | Pages, Server Actions and webhook |
| `scripts/paystack-check.mjs` | Checks the key and which currencies the account can charge |
| `scripts/simulate-paystack-webhook.mjs` | Sends a signed `charge.success` for a real test payment to your local webhook |

## Environment variables

Set these in `.env.local` locally; `.env.example` is the template. Never commit real values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PAYSTACK_SECRET_KEY` | yes | Paystack secret key. `sk_test_…` while testing. |
| `PAYMENT_LINK_SECRET` | yes | 64 random hex characters (`openssl rand -hex 32`). Encrypts links, signs metadata and the Studio cookie. **Changing it invalidates every link and signs everyone out of the Studio.** |
| `STUDIO_PASSCODE` | yes | Passcode for `/studio/payments`, at least 8 characters. Use a long one: wrong guesses are only slowed down, not counted. Changing it signs everyone out. |
| `PAYMENTS_ENABLED` | yes | Must be exactly `true`. Anything else makes `/studio`, `/pay` and the webhook return 404. |
| `PAYMENTS_BASE_URL` | no | Public origin for links and the Paystack callback, e.g. a tunnel URL. On Vercel production the main domain (`VERCEL_PROJECT_PRODUCTION_URL`) is used, so links never carry a protected `*.vercel.app` address; elsewhere the request's own host. |
| `PAYSTACK_ALLOW_LIVE` | no | Must be `true` before an `sk_live_` key is accepted. Without it, payments refuse to run with a live key. |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD` | yes | SMTP settings shared with the enquiry forms (`EMAIL_PORT` is usually 587). |
| `EMAIL_TO` | yes | Inbox for enquiries and internal payment notifications. |

## Test keys

Paystack dashboard → switch to **Test Mode** → **Settings → API Keys & Webhooks** → copy the
**Test Secret Key** into `PAYSTACK_SECRET_KEY`. Then run:

```bash
node scripts/paystack-check.mjs
```

It confirms the key is a test key, that Paystack accepts it, and which of USD and KES the
account can charge. If USD reports *"Currency not supported by merchant"*, ask Paystack support
to enable USD for the business. Until then the Studio won't create or email USD links, and an
older USD link shows the client a polite "not available yet, please contact us" note instead of
a Pay button. Once Paystack enables USD it becomes available within 10 minutes, with no code
change.

## Receiving webhooks while testing

Paystack only calls the **Test Webhook URL** set under **Settings → API Keys & Webhooks** (Test
Mode). Choose one of these:

- **No tunnel (quickest).** Pay with a test card, copy the reference from the return page or
  the Paystack dashboard, then run:

  ```bash
  node scripts/simulate-paystack-webhook.mjs WA-2027-014-DEP-3F9A1C2B7E
  ```

  It fetches that transaction from Paystack and posts a correctly signed `charge.success` to
  `http://localhost:3000/api/paystack/webhook`. Add `--bad-signature` to check that unsigned
  events are rejected with 401.
- **Tunnel.** Run `npm run dev`, then `cloudflared tunnel --url http://localhost:3000` (or
  `ngrok http 3000`). Set the Test Webhook URL to `https://<tunnel-host>/api/paystack/webhook`.
  Open the Studio on `localhost`, not through the tunnel.
- **Vercel preview.**
  1. In Vercel, set the variables above for the **Preview** environment only.
  2. Turn on **Deployment Protection → Protection Bypass for Automation**.
  3. Set the Test Webhook URL to
     `https://<preview-host>/api/paystack/webhook?x-vercel-protection-bypass=<bypass secret>`.

Paystack sends webhooks from 52.31.139.75, 52.49.173.169 and 52.214.14.220. The code relies on
the signature rather than an IP allowlist, so the simulation script works locally.

### Duplicate emails

There is no database to remember which events were handled. When Paystack retries an event, or
someone resends it from the dashboard, the receipt and notification go out again. Paystack
retries failed deliveries:
- **Test mode:** hourly for 10 hours.
- **Live mode:** every 3 minutes for the first 4 tries, then hourly for 72 hours.

The webhook answers 200 straight away to keep retries rare. If the receipt still fails after its
retries, the team notification says so; press **Resend receipt** in the Studio's Payments tab.

## Test cards (from Paystack's Test Payments page, November 2026)

Any future expiry date works.

| Outcome | Card number | CVV | Extra |
| --- | --- | --- | --- |
| Success, no PIN or OTP | 4084 0840 8408 4081 | 408 | |
| Success with PIN | 5078 5078 5078 5078 12 | 081 | PIN 1111 |
| Success with PIN and OTP | 5060 6666 6666 6666 666 | 123 | PIN 1234, OTP 123456 |
| Declined | 4084 0800 0000 5408 | 001 | |
| Insufficient funds | 4084 0800 0067 0037 | 787 | |

M-Pesa test number: **+254 710 000 000** (no PIN or OTP).

## Test checklist

1. `node scripts/paystack-check.mjs` passes for the key, and for KES (USD once enabled).
2. `npm run dev`, open `/studio`. A wrong passcode is refused; the right one opens the Studio.
3. Create a KES deposit link using **your own email** as the client email.
4. Click **Email link to client** and check the branded email arrives (subject starts with
   `[TEST]`).
5. Open the link and check the details, the note and "Payments are processed securely by
   Paystack".
6. **Pay securely** with the **declined** card. Close the checkout, then open
   `/pay/<token>/complete?reference=<that reference>`. It shows "Your payment wasn't
   completed" with **Try again**.
7. **Pay securely** again with the **success** card. You land on the return page showing
   **Thank you**.
8. Reopen the link: it now says **Payment received, thank you**, with no pay button.
9. Run `node scripts/simulate-paystack-webhook.mjs <reference>`. The client receipt and the
   `[TEST]` internal notification arrive.
10. Change one character in the middle of the link: it shows **This link is no longer valid**.
11. A link whose due date was more than 30 days ago shows the same message. The Studio won't
    create one, so this needs a token made in a test script.
12. Run with `PAYMENTS_ENABLED=false`: `/studio`, `/pay/…` and the webhook all return 404.

## Go-live checklist (later, only when testing is signed off)

Do these in this order, and only in Vercel **Production**:

1. Paystack: complete business verification and switch to **Live Mode**.
2. Ask Paystack to enable **USD** and add a **USD settlement account**. Confirm with
   `paystack-check` against a test key before relying on it.
3. Vercel **Production** environment variables:
   - `PAYSTACK_SECRET_KEY` = the **live** secret key;
   - `PAYSTACK_ALLOW_LIVE=true`;
   - a fresh `PAYMENT_LINK_SECRET` (test links will stop working, which is intended);
   - a strong `STUDIO_PASSCODE`;
   - `PAYMENTS_ENABLED=true`;
   - the `EMAIL_*` values.

   Leave `PAYMENTS_BASE_URL` empty.
4. Paystack (Live Mode) → **Settings → API Keys & Webhooks**: set the **Live Webhook URL** to
   `https://theafricanwanderlusts.com/api/paystack/webhook`. The live callback is set per
   transaction, so the dashboard callback can stay empty.
5. Merge and deploy, then make one small real payment with a link to yourself. Check:
   - the return page;
   - "Payment received" on the link;
   - the receipt and notification emails;
   - that the payment appears in the Paystack dashboard.

   Refund it from the dashboard afterwards.
6. To switch payments off again at any time, set `PAYMENTS_ENABLED` to anything other than
   `true` and redeploy.
