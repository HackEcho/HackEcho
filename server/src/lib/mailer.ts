import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

interface MailConfig {
  host?: string;
  port: number;
  user?: string;
  pass?: string;
  from: string;
}

const cfg: MailConfig = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.SMTP_FROM || 'HackEcho <noreply@hackecho.org>',
};

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!cfg.host || !cfg.user || !cfg.pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: { user: cfg.user, pass: cfg.pass },
    });
  }
  return transporter;
}

export function isMailEnabled(): boolean {
  return !!(cfg.host && cfg.user && cfg.pass);
}

export interface MailMessage {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(msg: MailMessage): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.warn('[mail] SMTP not configured; skipping email to', msg.to);
    return false;
  }
  try {
    await t.sendMail({ from: cfg.from, to: msg.to, subject: msg.subject, text: msg.text, html: msg.html });
    return true;
  } catch (e: any) {
    console.error('[mail] send failed:', e?.message);
    return false;
  }
}

export function textToHtml(text: string): string {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = esc.replace(/\n/g, '<br/>');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111827">${html}</div>`;
}
