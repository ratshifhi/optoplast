// Email service for sending invitations and notifications
import nodemailer from 'nodemailer';

export interface SendInviteEmailParams {
  to: string;
  name: string;
  inviteToken: string;
  invitedBy?: string;
}

export class EmailService {
  private static transporter: nodemailer.Transporter | null = null;

  // Initialize email transporter
  private static getTransporter() {
    if (this.transporter) {
      return this.transporter;
    }

    // Configure based on environment variables
    const emailConfig = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    };

    this.transporter = nodemailer.createTransport(emailConfig);
    return this.transporter;
  }

  // Send invite email
  static async sendInviteEmail(params: SendInviteEmailParams): Promise<void> {
    try {
      const { to, name, inviteToken, invitedBy } = params;
      
      const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      const setupUrl = `${appUrl}/auth/setup?token=${inviteToken}`;

      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: 'Welcome to OPTOPLAST CC - Setup Your Account',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>OPTOPLAST CC</h1>
                  <p>Production Management System</p>
                </div>
                <div class="content">
                  <h2>Welcome, ${name}!</h2>
                  <p>You've been invited to join OPTOPLAST CC's production management system${invitedBy ? ` by ${invitedBy}` : ''}.</p>
                  
                  <p>To get started, please click the button below to set up your account:</p>
                  
                  <div style="text-align: center;">
                    <a href="${setupUrl}" class="button">Setup My Account</a>
                  </div>
                  
                  <p>Or copy and paste this link into your browser:</p>
                  <p style="background-color: #e5e7eb; padding: 10px; border-radius: 4px; word-break: break-all;">
                    ${setupUrl}
                  </p>
                  
                  <p><strong>This invitation will expire in 7 days.</strong></p>
                  
                  <p>If you didn't expect this invitation, you can safely ignore this email.</p>
                </div>
                <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.</p>
                </div>
              </div>
            </body>
          </html>
        `,
        text: `
Welcome to OPTOPLAST CC, ${name}!

You've been invited to join OPTOPLAST CC's production management system${invitedBy ? ` by ${invitedBy}` : ''}.

To get started, please visit the following link to set up your account:
${setupUrl}

This invitation will expire in 7 days.

If you didn't expect this invitation, you can safely ignore this email.

© ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.
        `,
      };

      const transporter = this.getTransporter();
      await transporter.sendMail(mailOptions);
      
      console.log('Invite email sent successfully to:', to);
    } catch (error) {
      console.error('Error sending invite email:', error);
      throw new Error('Failed to send invite email');
    }
  }

  // Send password reset email
  static async sendPasswordResetEmail(to: string, name: string, resetToken: string): Promise<void> {
    try {
      const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      const resetUrl = `${appUrl}/auth/reset-password?token=${resetToken}`;

      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: 'Reset Your Password - OPTOPLAST CC',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>OPTOPLAST CC</h1>
                </div>
                <div class="content">
                  <h2>Password Reset Request</h2>
                  <p>Hi ${name},</p>
                  <p>We received a request to reset your password. Click the button below to create a new password:</p>
                  
                  <div style="text-align: center;">
                    <a href="${resetUrl}" class="button">Reset Password</a>
                  </div>
                  
                  <p>Or copy and paste this link into your browser:</p>
                  <p style="background-color: #e5e7eb; padding: 10px; border-radius: 4px; word-break: break-all;">
                    ${resetUrl}
                  </p>
                  
                  <p><strong>This link will expire in 1 hour.</strong></p>
                  
                  <p>If you didn't request a password reset, you can safely ignore this email.</p>
                </div>
                <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.</p>
                </div>
              </div>
            </body>
          </html>
        `,
      };

      const transporter = this.getTransporter();
      await transporter.sendMail(mailOptions);
      
      console.log('Password reset email sent successfully to:', to);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }
}

export const emailService = EmailService;
