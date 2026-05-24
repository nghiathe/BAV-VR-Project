import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('MAIL_HOST');
    const port = this.config.get<number>('MAIL_PORT');
    const user = this.config.get<string>('MAIL_USER');
    const pass = this.config.get<string>('MAIL_PASS');
    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: port ?? 587,
        secure: port === 465,
        auth: { user, pass },
      });
    } else {
      console.warn('[MailService] MAIL_* not set – verification links will be logged only.');
    }
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const baseUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    const verifyUrl = `${baseUrl}/login?verify=${encodeURIComponent(token)}`;
    const subject = 'Confirm your email';
    const html = `
      <p>Please confirm your email by clicking the link below:</p>
      <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p>This link expires in 24 hours.</p>
    `;

    if (this.transporter) {
      await this.transporter.sendMail({
        from: this.config.get<string>('MAIL_FROM') || 'noreply@localhost',
        to,
        subject,
        html,
      });
    } else {
      console.log('[MailService] Verification link (no SMTP):', verifyUrl);
    }
  }
}
