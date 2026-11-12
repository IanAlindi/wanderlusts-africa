import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

export function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT ?? 587),
      secure: false, // STARTTLS on port 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }
  return transporter;
}

export type EnquiryField = { label: string; value: string };

export const INK = "#1a1a1a";
export const BRONZE = "#8c734b";
export const PAPER = "#faf8f4";
export const SAND = "#f2ece1";
export const HAIRLINE = "#e5ded1";

export const SERIF = "Georgia, 'Times New Roman', Times, serif";
export const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Values longer than this get their own full-width block. */
const LONG_VALUE = 70;

export async function sendEnquiryEmail({
  formName,
  subjectLine,
  fields,
}: {
  formName: string;
  subjectLine: string;
  fields: EnquiryField[];
}) {
  const filled = fields.filter((f) => f.value && f.value.trim().length > 0);

  const enquirerName = [
    filled.find((f) => /first name/i.test(f.label))?.value,
    filled.find((f) => /last name/i.test(f.label))?.value,
  ]
    .filter(Boolean)
    .join(" ");

  const enquirerEmail = filled.find((f) => /email/i.test(f.label))?.value;

  const receivedAt = new Date().toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  });

  const rows = filled
    .map((f) => {
      const value = escapeHtml(f.value).replace(/\n/g, "<br/>");
      const label = escapeHtml(f.label);

      // Long-form answers read better stacked, full width.
      if (f.value.length > LONG_VALUE) {
        return `
          <tr>
            <td colspan="2" style="padding:22px 0 6px;border-top:1px solid ${HAIRLINE};">
              <div style="font-family:${SANS};font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:${BRONZE};">${label}</div>
              <div style="font-family:${SERIF};font-size:16px;line-height:1.65;color:${INK};padding-top:10px;">${value}</div>
            </td>
          </tr>`;
      }

      return `
        <tr>
          <td style="padding:14px 28px 14px 0;border-top:1px solid ${HAIRLINE};font-family:${SANS};font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:${BRONZE};white-space:nowrap;vertical-align:top;width:38%;">${label}</td>
          <td style="padding:14px 0;border-top:1px solid ${HAIRLINE};font-family:${SERIF};font-size:16px;line-height:1.5;color:${INK};vertical-align:top;">${value}</td>
        </tr>`;
    })
    .join("");

  const replyBlock = enquirerEmail
    ? `
      <tr>
        <td style="padding:0 44px 40px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${SAND};border-radius:2px;">
            <tr>
              <td style="padding:20px 24px;font-family:${SANS};font-size:13px;line-height:1.6;color:${INK};">
                Replying to this email reaches
                <a href="mailto:${escapeHtml(enquirerEmail)}" style="color:${BRONZE};text-decoration:none;font-weight:600;">${escapeHtml(enquirerEmail)}</a>
                directly.
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:${PAPER};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    ${escapeHtml(formName)}${enquirerName ? ` from ${escapeHtml(enquirerName)}` : ""} — received ${escapeHtml(receivedAt)}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAPER};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;width:100%;background:#ffffff;border:1px solid ${HAIRLINE};">

          <!-- Header -->
          <tr>
            <td style="background:${INK};padding:40px 44px;">
              <div style="font-family:${SANS};font-size:10px;letter-spacing:0.34em;text-transform:uppercase;color:${BRONZE};">
                The African Wanderlusts
              </div>
              <div style="font-family:${SERIF};font-size:30px;line-height:1.25;color:${PAPER};padding-top:16px;">
                ${escapeHtml(formName)}
              </div>
              ${
                enquirerName
                  ? `<div style="font-family:${SERIF};font-size:17px;font-style:italic;color:rgba(250,248,244,0.55);padding-top:8px;">from ${escapeHtml(enquirerName)}</div>`
                  : ""
              }
            </td>
          </tr>

          <!-- Received -->
          <tr>
            <td style="padding:22px 44px 0;font-family:${SANS};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:rgba(26,26,26,0.4);">
              Received &nbsp;·&nbsp; ${escapeHtml(receivedAt)}
            </td>
          </tr>

          <!-- Fields -->
          <tr>
            <td style="padding:18px 44px 34px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${rows}
              </table>
            </td>
          </tr>

          ${replyBlock}

          <!-- Footer -->
          <tr>
            <td style="background:${PAPER};border-top:1px solid ${HAIRLINE};padding:24px 44px;font-family:${SANS};font-size:11px;line-height:1.7;color:rgba(26,26,26,0.45);">
              Sent from theafricanwanderlusts.com &nbsp;·&nbsp; Held in confidence
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text =
    `${formName}${enquirerName ? ` — ${enquirerName}` : ""}\n` +
    `Received: ${receivedAt}\n\n` +
    filled.map((f) => `${f.label}\n${f.value}`).join("\n\n");

  await getTransporter().sendMail({
    from: `"The African Wanderlusts" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO,
    replyTo: enquirerEmail || undefined,
    subject: subjectLine,
    text,
    html,
  });
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
