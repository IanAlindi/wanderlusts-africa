import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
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

export async function sendEnquiryEmail({
  formName,
  subjectLine,
  fields,
}: {
  formName: string;
  subjectLine: string;
  fields: EnquiryField[];
}) {
  const rows = fields
    .filter((f) => f.value && f.value.trim().length > 0)
    .map(
      (f) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#8c734b;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;white-space:nowrap;vertical-align:top;">${escapeHtml(
          f.label
        )}</td><td style="padding:8px 0;color:#1a1a1a;font-size:15px;">${escapeHtml(
          f.value
        ).replace(/\n/g, "<br/>")}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;">
      <h2 style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:0.2em;text-transform:uppercase;color:#8c734b;margin-bottom:24px;">
        ${escapeHtml(formName)}
      </h2>
      <table style="width:100%;border-collapse:collapse;">${rows}</table>
    </div>
  `;

  const text = fields
    .filter((f) => f.value && f.value.trim().length > 0)
    .map((f) => `${f.label}: ${f.value}`)
    .join("\n");

  await getTransporter().sendMail({
    from: `"${formName}" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO,
    replyTo: fields.find((f) => /email/i.test(f.label))?.value || undefined,
    subject: subjectLine,
    text,
    html,
  });
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
