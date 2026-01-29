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
      // Handle certificate issues with shared hosting
      tls: {
        rejectUnauthorized: false, // Allow self-signed certificates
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

  // Send temporary password email (for admin activation)
  static async sendTemporaryPasswordEmail(to: string, name: string, tempPassword: string): Promise<void> {
    try {
      console.log('Attempting to send temporary password email to:', to);
      console.log('SMTP Config:', {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE,
        user: process.env.SMTP_USER ? '***' : 'NOT_SET',
        password: process.env.SMTP_PASSWORD ? '***' : 'NOT_SET',
      });

      const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      const signInUrl = `${appUrl}/auth/signin`;

      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: 'Your Account Has Been Activated - OPTOPLAST CC',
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
                .password-box { background-color: #e5e7eb; padding: 15px; border-radius: 4px; font-family: monospace; font-size: 18px; font-weight: bold; text-align: center; margin: 20px 0; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>OPTOPLAST CC</h1>
                </div>
                <div class="content">
                  <h2>Account Activated</h2>
                  <p>Hi ${name},</p>
                  <p>Your account has been activated by an administrator. You can now sign in using your email and the temporary password below:</p>
                  
                  <div class="password-box">
                    ${tempPassword}
                  </div>
                  
                  <p><strong>Important:</strong> Please change this password after your first login for security.</p>
                  
                  <div style="text-align: center;">
                    <a href="${signInUrl}" class="button">Sign In Now</a>
                  </div>
                  
                  <p>Sign in URL: <a href="${signInUrl}">${signInUrl}</a></p>
                  
                  <p>If you have any questions, please contact your administrator.</p>
                </div>
                <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.</p>
                </div>
              </div>
            </body>
          </html>
        `,
        text: `
Hi ${name},

Your account has been activated by an administrator. You can now sign in using your email and the temporary password below:

Temporary Password: ${tempPassword}

Important: Please change this password after your first login for security.

Sign in at: ${signInUrl}

If you have any questions, please contact your administrator.

© ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.
        `,
      };

      const transporter = this.getTransporter();
      
      // Test the connection first
      console.log('Testing SMTP connection...');
      await transporter.verify();
      console.log('SMTP connection verified successfully');
      
      await transporter.sendMail(mailOptions);
      
      console.log('Temporary password email sent successfully to:', to);
    } catch (error) {
      console.error('Error sending temporary password email:', error);
      // Don't throw error - just log it so the activation can still succeed
      console.log('Email sending failed, but user activation will continue');
    }
  }
  // Send form PDF email
  static async sendFormPDFEmail(
    to: string, 
    formTitle: string, 
    pdfBuffer: Uint8Array, 
    fileName: string,
    formData?: any
  ): Promise<void> {
    try {
      console.log('Attempting to send form PDF email to:', to);
      
      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: `${formTitle} - OPTOPLAST CC`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                .form-details { background-color: #e5e7eb; padding: 15px; border-radius: 4px; margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>OPTOPLAST CC</h1>
                  <p>Production Management System</p>
                </div>
                <div class="content">
                  <h2>${formTitle}</h2>
                  <p>Please find attached the ${formTitle.toLowerCase()} PDF report.</p>
                  
                  ${formData ? `
                  <div class="form-details">
                    <h3>Form Details:</h3>
                    <p><strong>Date:</strong> ${formData.date || 'N/A'}</p>
                    ${formData.machineNumber ? `<p><strong>Machine:</strong> ${formData.machineNumber}</p>` : ''}
                    ${formData.customerName ? `<p><strong>Customer:</strong> ${formData.customerName}</p>` : ''}
                    ${formData.deliveryNoteNumber ? `<p><strong>Delivery Note:</strong> ${formData.deliveryNoteNumber}</p>` : ''}
                  </div>
                  ` : ''}
                  
                  <p>This email was automatically generated when the form was saved.</p>
                  
                  <p>If you have any questions about this report, please contact the production team.</p>
                </div>
                <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.</p>
                </div>
              </div>
            </body>
          </html>
        `,
        text: `
${formTitle} - OPTOPLAST CC

Please find attached the ${formTitle.toLowerCase()} PDF report.

${formData ? `
Form Details:
Date: ${formData.date || 'N/A'}
${formData.machineNumber ? `Machine: ${formData.machineNumber}` : ''}
${formData.customerName ? `Customer: ${formData.customerName}` : ''}
${formData.deliveryNoteNumber ? `Delivery Note: ${formData.deliveryNoteNumber}` : ''}
` : ''}

This email was automatically generated when the form was saved.

If you have any questions about this report, please contact the production team.

© ${new Date().getFullYear()} OPTOPLAST CC. All rights reserved.
        `,
        attachments: [
          {
            filename: fileName,
            content: Buffer.from(pdfBuffer),
            contentType: 'application/pdf'
          }
        ]
      };

      const transporter = this.getTransporter();
      await transporter.sendMail(mailOptions);
      
      console.log('Form PDF email sent successfully to:', to);
    } catch (error) {
      console.error('Error sending form PDF email:', error);
      // Don't throw error - just log it so the form save can still succeed
      console.log('Email sending failed, but form save will continue');
    }
  }
}

export const emailService = EmailService;