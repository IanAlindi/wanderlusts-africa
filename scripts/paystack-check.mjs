#!/usr/bin/env node
/**
 * Checks the Paystack setup in .env.local without printing any secret value.
 *
 *   node scripts/paystack-check.mjs
 *
 * Reports whether PAYSTACK_SECRET_KEY is a test key, whether Paystack accepts
 * it, and which currencies the account can charge, by initializing a tiny test
 * transaction in USD and in KES. Those transactions are never paid; Paystack
 * lists them as "abandoned" in the test dashboard.
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const API = "https://api.paystack.co";
const CHECK_EMAIL = "paystack-check@example.com";
const CURRENCY_PROBES = [
  { currency: "USD", amount: 200, label: "USD 2.00" },
  { currency: "KES", amount: 30000, label: "KES 300.00" },
];

let failures = 0;
const ok = (msg) => console.log(`  OK    ${msg}`);
const bad = (msg) => {
  failures++;
  console.log(`  FAIL  ${msg}`);
};
const info = (msg) => console.log(`        ${msg}`);

const envPath = resolve(process.cwd(), ".env.local");
if (!existsSync(envPath)) {
  console.error("No .env.local found. Run this from the project root.");
  process.exit(1);
}
process.loadEnvFile(envPath);

const key = (process.env.PAYSTACK_SECRET_KEY ?? "").trim();

async function paystack(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON error page.
  }
  return { httpStatus: res.status, ok: res.ok && json?.status === true, json };
}

console.log("\nPaystack key");
if (!key) {
  bad("PAYSTACK_SECRET_KEY is not set in .env.local.");
  process.exit(1);
}
if (key.startsWith("sk_live_")) {
  bad("PAYSTACK_SECRET_KEY is a LIVE key. This check only runs with test keys (sk_test_...).");
  process.exit(1);
}
if (!key.startsWith("sk_test_")) {
  bad("PAYSTACK_SECRET_KEY doesn't look like a Paystack secret key (expected sk_test_...).");
  process.exit(1);
}
ok("It is a TEST key (sk_test_...).");

console.log("\nAuthentication");
const balance = await paystack("/balance");
if (balance.ok) {
  ok("Paystack accepted the key.");
  const balanceCurrencies = (balance.json.data ?? []).map((b) => b.currency).filter(Boolean);
  if (balanceCurrencies.length) info(`Balance currencies on the account: ${balanceCurrencies.join(", ")}`);
} else {
  bad(`Paystack rejected the key (HTTP ${balance.httpStatus}: ${balance.json?.message ?? "no message"}).`);
}

console.log("\nCurrencies (initializing a tiny test transaction in each)");
for (const probe of balance.ok ? CURRENCY_PROBES : []) {
  const reference = `WA-CHECK-${probe.currency}-${randomBytes(4).toString("hex")}`;
  const res = await paystack("/transaction/initialize", {
    method: "POST",
    body: {
      email: CHECK_EMAIL,
      amount: String(probe.amount),
      currency: probe.currency,
      reference,
      metadata: JSON.stringify({ purpose: "currency-check" }),
    },
  });
  if (res.ok) {
    ok(`${probe.currency}: can charge (initialized ${probe.label}, reference ${reference}).`);
  } else {
    bad(
      `${probe.currency}: cannot charge yet. Paystack said: "${res.json?.message ?? `HTTP ${res.httpStatus}`}"`
    );
  }
}

console.log("\nOther payment settings (values not shown)");
const check = (passed, okMsg, badMsg) => (passed ? ok(okMsg) : bad(badMsg));
const value = (name) => (process.env[name] ?? "").trim();

check(
  value("PAYMENT_LINK_SECRET").length >= 32,
  "PAYMENT_LINK_SECRET is set and long enough.",
  "PAYMENT_LINK_SECRET is missing or shorter than 32 characters."
);
check(
  value("STUDIO_PASSCODE").length >= 8,
  "STUDIO_PASSCODE is set (8+ characters).",
  "STUDIO_PASSCODE is missing or shorter than 8 characters."
);
if (process.env.PAYMENTS_ENABLED === "true") {
  ok('PAYMENTS_ENABLED is "true" (payments are on locally).');
} else {
  info('PAYMENTS_ENABLED is not "true", so /studio, /pay and the webhook return 404.');
}
for (const name of ["EMAIL_HOST", "EMAIL_PORT", "EMAIL_USER", "EMAIL_PASSWORD", "EMAIL_TO"]) {
  check(Boolean(value(name)), `${name} is set.`, `${name} is missing.`);
}

console.log(failures ? `\n${failures} check(s) failed.\n` : "\nAll checks passed.\n");
// Setting exitCode (rather than calling process.exit after fetch) avoids a libuv assertion on Windows.
process.exitCode = failures ? 1 : 0;
