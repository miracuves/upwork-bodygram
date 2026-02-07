import nodemailer from "nodemailer";

type StaffEmailParams = {
  customerName: string;
  customerEmail: string;
  codeUsed: string;
  scanSessionId: string;
  timestamp: string;
  resultsJson: string;
};

function getTransporter() {
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    return nodemailer.createTransport({
      host: "smtp.resend.com",
      port: 465,
      secure: true,
      auth: { user: "resend", pass: apiKey },
    });
  }
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (host && port && user && pass) {
    return nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465,
      auth: { user, pass },
    });
  }
  return null;
}

export async function sendStaffNotification(params: StaffEmailParams): Promise<void> {
  const to = process.env.STAFF_EMAIL;
  if (!to) {
    console.warn("STAFF_EMAIL not set; skipping staff email");
    return;
  }
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("No email config (RESEND_API_KEY or SMTP_*); skipping staff email");
    return;
  }

  const from = process.env.SMTP_FROM || process.env.RESEND_FROM || "noreply@bodygram-scan.local";
  const subject = `Body scan completed: ${params.customerName} (${params.customerEmail})`;
  const text = [
    `Customer: ${params.customerName}`,
    `Email: ${params.customerEmail}`,
    `Code used: ${params.codeUsed}`,
    `Scan session ID: ${params.scanSessionId}`,
    `Timestamp: ${params.timestamp}`,
    "",
    "Measurement results (JSON):",
    params.resultsJson,
  ].join("\n");

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    attachments: [
      { filename: "measurements.json", content: params.resultsJson, contentType: "application/json" },
    ],
  });
}
