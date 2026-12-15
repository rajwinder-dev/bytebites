import nodemailer from "nodemailer";
import type { EmailTemplate } from "./templates";

export interface SendMailResult {
  sent: boolean;
  previewUrl?: string;
  fallbackLogged?: boolean;
}

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;
const smtpFrom = process.env.SMTP_FROM || "ByteBites <no-reply@bytebites.local>";

const isSmtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!isSmtpConfigured) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }
  return cachedTransporter;
}

/**
 * Sends an email via Nodemailer SMTP.
 * For unbreakable demos: if SMTP credentials are not configured or fail,
 * logs the full email text/links cleanly to server console instead of crashing.
 */
export async function sendMail(
  to: string,
  template: EmailTemplate,
): Promise<SendMailResult> {
  const transporter = getTransporter();

  if (!transporter) {
    console.info(
      `\n[ByteBites Mailer - SMTP not configured, Demo Console Output]\nTo: ${to}\nSubject: ${template.subject}\n---\n${template.text}\n---\n`,
    );
    return { sent: true, fallbackLogged: true };
  }

  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    return { sent: true, previewUrl };
  } catch (error) {
    console.error("[ByteBites Mailer] SMTP send failed, falling back to console log:", error);
    console.info(
      `\n[ByteBites Mailer - Fallback Console Output]\nTo: ${to}\nSubject: ${template.subject}\n---\n${template.text}\n---\n`,
    );
    return { sent: false, fallbackLogged: true };
  }
}
