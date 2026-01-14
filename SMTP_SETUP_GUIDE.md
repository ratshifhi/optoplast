# SMTP Setup Guide for Firebase App Hosting

This guide explains how to configure SMTP email for user invitations in your Firebase App Hosting deployment.

## ✅ What's Already Done

1. **Local Development**: SMTP credentials are already configured in `.env.local`
2. **Code Implementation**: Email service is ready to send invitation emails
3. **Configuration Files**: `apphosting.yaml` updated with SMTP environment variables

## 🚀 Setup for Firebase App Hosting (Production)

### Option 1: Run the Complete Setup Script (Recommended)

This script sets up ALL secrets including SMTP:

```bash
bash setup-all-secrets-with-smtp.sh
```

This will configure:
- NextAuth secrets (URL and secret key)
- Google OAuth credentials
- **SMTP credentials (MailerSend)**

### Option 2: Setup Only SMTP Secrets

If you already have other secrets configured:

```bash
bash setup-smtp-secrets.sh
```

### Option 3: Manual Setup

If you prefer to set secrets manually:

```bash
# Login to Firebase
firebase login

# Use your project
firebase use optoplast-50935

# Set each SMTP secret
echo "smtp.mailersend.net" | firebase apphosting:secrets:set SMTP_HOST
echo "587" | firebase apphosting:secrets:set SMTP_PORT
echo "false" | firebase apphosting:secrets:set SMTP_SECURE
echo "MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net" | firebase apphosting:secrets:set SMTP_USER
echo "mssp.L9Rpjs7.z3m5jgrjm5z4dpyo.AkdAgAb" | firebase apphosting:secrets:set SMTP_PASSWORD
echo "noreply@optoplast.com" | firebase apphosting:secrets:set SMTP_FROM

# Grant access to secrets
firebase apphosting:secrets:grantaccess SMTP_HOST --optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_PORT --backend
firebase apphosting:secrets:grantaccess SMTP_SECURE --backend
firebase apphosting:secrets:grantaccess SMTP_USER --backend
firebase apphosting:secrets:grantaccess SMTP_PASSWORD --backend
firebase apphosting:secrets:grantaccess SMTP_FROM --backend
```

## 📧 SMTP Provider: MailerSend

**Current Configuration:**
- **Host**: smtp.mailersend.net
- **Port**: 587
- **Security**: TLS (STARTTLS)
- **Username**: MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net
- **Password**: mssp.L9Rpjs7.z3m5jgrjm5z4dpyo.AkdAgAb
- **From Address**: noreply@optoplast.com

### MailerSend Features:
- ✅ Free tier: 3,000 emails/month
- ✅ No credit card required
- ✅ Easy setup
- ✅ Good deliverability

## 🧪 Testing Email Functionality

### Local Testing (Development)

1. Make sure `.env.local` has SMTP credentials (already configured)
2. Start your dev server: `npm run dev`
3. Go to: http://localhost:3000/dashboard/user-management
4. Click "Invite User"
5. Fill in the form and check "Send invitation email"
6. Check the recipient's email inbox

### Production Testing (Firebase App Hosting)

1. Run the setup script (see above)
2. Wait 2-3 minutes for secrets to propagate
3. Commit and push your changes
4. Firebase will automatically redeploy
5. Go to your production URL: https://optoplast-cc--optoplast-50935.us-east4.hosted.app
6. Navigate to User Management
7. Invite a test user

## 📋 Verification Checklist

- [ ] SMTP secrets set in Firebase
- [ ] Access granted to all SMTP secrets
- [ ] `apphosting.yaml` includes SMTP environment variables
- [ ] Changes committed and pushed to repository
- [ ] Firebase deployment completed successfully
- [ ] Test email sent successfully

## 🔍 Troubleshooting

### Emails Not Sending

1. **Check Firebase Secrets**:
   ```bash
   firebase apphosting:secrets:list
   ```
   Verify all SMTP secrets are listed.

2. **Check Logs**:
   - Go to Firebase Console
   - Navigate to App Hosting
   - Check deployment logs for errors

3. **Verify MailerSend Account**:
   - Login to MailerSend dashboard
   - Check if domain is verified
   - Check sending limits

4. **Test SMTP Credentials Locally**:
   - Run the app locally with the same credentials
   - Check console for error messages

### Common Issues

**Issue**: "Failed to send email"
- **Solution**: Check SMTP credentials are correct
- **Solution**: Verify MailerSend account is active

**Issue**: "Connection timeout"
- **Solution**: Check firewall settings
- **Solution**: Verify port 587 is not blocked

**Issue**: "Authentication failed"
- **Solution**: Regenerate SMTP password in MailerSend
- **Solution**: Update secrets in Firebase

## 🔄 Updating SMTP Credentials

If you need to change SMTP provider or credentials:

1. Update `.env.local` for local development
2. Update secrets in Firebase:
   ```bash
   echo "new-value" | firebase apphosting:secrets:set SECRET_NAME
   ```
3. Update `apphosting.yaml` if needed
4. Commit and push changes

## 📚 Additional Resources

- [MailerSend Documentation](https://www.mailersend.com/help)
- [Firebase App Hosting Secrets](https://firebase.google.com/docs/app-hosting/configure#secrets)
- [Nodemailer Documentation](https://nodemailer.com/)

## 🎯 Next Steps

After SMTP is configured:

1. **Create Admin User**: Manually create first admin user in Firestore
2. **Invite Team Members**: Use User Management to invite team
3. **Test Workflow**: Complete user invitation → setup → sign in flow
4. **Monitor**: Check email delivery rates in MailerSend dashboard

## 💡 Tips

- **Email Deliverability**: Consider verifying your domain in MailerSend for better deliverability
- **Rate Limits**: MailerSend free tier has 3,000 emails/month limit
- **Monitoring**: Set up email delivery monitoring in MailerSend
- **Backup**: Keep SMTP credentials in a secure password manager
