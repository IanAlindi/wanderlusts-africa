import { createHash, createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getLinkSecret, PaymentsConfigError } from "./config";

/**
 * The Payments Studio is protected by STUDIO_PASSCODE. Entering it sets a
 * signed, httpOnly cookie that lasts 12 hours. Changing the passcode (or
 * PAYMENT_LINK_SECRET) signs everyone out.
 */

export const STUDIO_COOKIE = "wa_studio";
const SESSION_SECONDS = 12 * 60 * 60;

function studioPasscode(): string {
  const passcode = process.env.STUDIO_PASSCODE ?? "";
  if (passcode.trim().length < 8) {
    throw new PaymentsConfigError(
      "STUDIO_PASSCODE is missing or shorter than 8 characters. Set it in .env.local."
    );
  }
  return passcode;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function signingKey(): Buffer {
  return Buffer.from(
    hkdfSync(
      "sha256",
      Buffer.from(getLinkSecret(), "utf8"),
      Buffer.from("wanderlusts-payments"),
      Buffer.from("studio-session"),
      32
    )
  );
}

function signature(expires: number): string {
  return createHmac("sha256", signingKey())
    .update(`${expires}.${sha256(studioPasscode()).toString("hex")}`)
    .digest("base64url");
}

export function passcodeMatches(input: string): boolean {
  return timingSafeEqual(sha256(input), sha256(studioPasscode()));
}

export function newSessionCookie() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return {
    name: STUDIO_COOKIE,
    value: `${expires}.${signature(expires)}`,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict" as const,
      path: "/studio",
      maxAge: SESSION_SECONDS,
    },
  };
}

export function isValidSession(value: string | undefined): boolean {
  if (!value) return false;
  const [expiresText, sig] = value.split(".");
  const expires = Number(expiresText);
  if (!Number.isSafeInteger(expires) || !sig) return false;
  if (Date.now() / 1000 > expires) return false;
  const expected = Buffer.from(signature(expires));
  const given = Buffer.from(sig);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function isStudioSignedIn(): Promise<boolean> {
  const store = await cookies();
  try {
    return isValidSession(store.get(STUDIO_COOKIE)?.value);
  } catch {
    return false;
  }
}
