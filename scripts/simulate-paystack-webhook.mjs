#!/usr/bin/env node
/**
 * Sends a correctly signed charge.success event for a real, successful TEST
 * payment to your local webhook, so you can test the emails without a tunnel.
 *
 *   node scripts/simulate-paystack-webhook.mjs <reference>
 *   node scripts/simulate-paystack-webhook.mjs <reference> --url http://localhost:3000/api/paystack/webhook
 *   node scripts/simulate-paystack-webhook.mjs <reference> --bad-signature   (expects 401)
 *
 * The reference is shown on the /pay/.../complete page and in the Paystack
 * test dashboard. Each run sends the receipt and notification emails again.
 */
import { createHmac } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const USAGE =
  "Usage: node scripts/simulate-paystack-webhook.mjs <reference> [--url <webhook url>] [--bad-signature]";

function parseArgs(argv) {
  const options = { reference: null, url: "http://localhost:3000/api/paystack/webhook", badSignature: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--url") options.url = argv[++i];
    else if (arg === "--bad-signature") options.badSignature = true;
    else if (!arg.startsWith("--")) options.reference = arg;
  }
  return options;
}

async function main() {
  const { reference, url, badSignature } = parseArgs(process.argv.slice(2));
  if (!reference || !/^[A-Za-z0-9.=-]{1,100}$/.test(reference)) {
    console.error(USAGE);
    return 1;
  }
  if (!url || !/^https?:\/\//.test(url)) {
    console.error("--url must be a full http(s) URL.");
    return 1;
  }

  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    console.error("No .env.local found. Run this from the project root.");
    return 1;
  }
  process.loadEnvFile(envPath);

  const key = (process.env.PAYSTACK_SECRET_KEY ?? "").trim();
  if (!key.startsWith("sk_test_")) {
    console.error("This script only runs with a Paystack TEST key (sk_test_...).");
    return 1;
  }

  const verify = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15_000),
  });
  const verified = await verify.json().catch(() => null);
  if (!verify.ok || verified?.status !== true) {
    console.error(`Paystack couldn't find ${reference}: ${verified?.message ?? `HTTP ${verify.status}`}`);
    return 1;
  }
  if (verified.data.status !== "success") {
    console.error(`${reference} is "${verified.data.status}", not "success". Use a successful test payment.`);
    return 1;
  }

  const body = JSON.stringify({ event: "charge.success", data: verified.data });
  let signature = createHmac("sha512", key).update(body, "utf8").digest("hex");
  if (badSignature) signature = `${signature[0] === "a" ? "b" : "a"}${signature.slice(1)}`;

  console.log(`Sending ${badSignature ? "a BADLY signed" : "a signed"} charge.success for ${reference} to ${url}`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-paystack-signature": signature },
    body,
    signal: AbortSignal.timeout(30_000),
  });
  console.log(`Webhook answered ${res.status}: ${(await res.text()).slice(0, 200)}`);

  if (badSignature) {
    console.log(res.status === 401 ? "Rejected as expected." : "Expected 401 for a bad signature.");
    return res.status === 401 ? 0 : 1;
  }
  if (res.ok) {
    console.log(
      `Emails are sent just after the response. Look for "[payments] webhook processed ${reference}" in the dev server log.`
    );
  }
  return res.ok ? 0 : 1;
}

// Setting exitCode (rather than calling process.exit) avoids a libuv assertion on Windows.
process.exitCode = await main();
