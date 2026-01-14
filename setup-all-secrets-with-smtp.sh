#!/bin/bash

echo "🔐 Setting up ALL Firebase App Hosting secrets (including SMTP)"
echo "================================================================"

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Installing..."
    npm install -g firebase-tools
fi

# Check if user is logged in
if ! firebase projects:list &> /dev/null; then
    echo "🔐 Please login to Firebase..."
    firebase login
fi

# Use the correct project
firebase use optoplast-50935

echo ""
echo "🎯 Setting up secrets for optoplast-50935"
echo ""

# Set NEXTAUTH_URL
echo "Setting NEXTAUTH_URL..."
echo "https://optoplast-cc--optoplast-50935.us-east4.hosted.app" | firebase apphosting:secrets:set NEXTAUTH_URL

# Generate and set NEXTAUTH_SECRET
echo ""
echo "🎲 Generating NextAuth secret..."
NEXTAUTH_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
echo "Generated: $NEXTAUTH_SECRET"
echo $NEXTAUTH_SECRET | firebase apphosting:secrets:set NEXTAUTH_SECRET

echo ""
echo "📝 Setting Google OAuth credentials..."
echo ""

# Google OAuth (you can update these if needed)
GOOGLE_CLIENT_ID="660935661330-6jm6vg70n36ldo5o71ht5obdig1180c1.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"

echo $GOOGLE_CLIENT_ID | firebase apphosting:secrets:set GOOGLE_CLIENT_ID
echo $GOOGLE_CLIENT_SECRET | firebase apphosting:secrets:set GOOGLE_CLIENT_SECRET

echo ""
echo "📧 Setting SMTP (MailerSend) credentials..."
echo ""

# MailerSend SMTP Configuration
echo "smtp.mailersend.net" | firebase apphosting:secrets:set SMTP_HOST
echo "587" | firebase apphosting:secrets:set SMTP_PORT
echo "false" | firebase apphosting:secrets:set SMTP_SECURE
echo "MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net" | firebase apphosting:secrets:set SMTP_USER
echo "mssp.L9Rpjs7.z3m5jgrjm5z4dpyo.AkdAgAb" | firebase apphosting:secrets:set SMTP_PASSWORD
echo "noreply@optoplast.com" | firebase apphosting:secrets:set SMTP_FROM

echo ""
echo "🔑 Granting App Hosting access to all secrets..."
echo ""

# Grant access to all secrets
ALL_SECRETS=(
    "NEXTAUTH_SECRET" 
    "NEXTAUTH_URL" 
    "GOOGLE_CLIENT_ID" 
    "GOOGLE_CLIENT_SECRET"
    "SMTP_HOST"
    "SMTP_PORT"
    "SMTP_SECURE"
    "SMTP_USER"
    "SMTP_PASSWORD"
    "SMTP_FROM"
)

for secret in "${ALL_SECRETS[@]}"; do
    echo "Granting access to: $secret"
    firebase apphosting:secrets:grantaccess $secret --backend=optoplast-cc
    if [ $? -eq 0 ]; then
        echo "✅ Access granted to $secret"
    else
        echo "⚠️  Failed to grant access to $secret (it might already have access)"
    fi
done

echo ""
echo "✅ All secrets set and access granted! Verifying..."
firebase apphosting:secrets:list

echo ""
echo "🎉 Setup completed!"
echo ""
echo "📋 Summary of secrets set:"
echo ""
echo "Authentication:"
echo "- NEXTAUTH_URL: https://optoplast-cc--optoplast-50935.us-east4.hosted.app"
echo "- NEXTAUTH_SECRET: ✅ Generated and set"
echo "- GOOGLE_CLIENT_ID: ✅ Set"
echo "- GOOGLE_CLIENT_SECRET: ✅ Set"
echo ""
echo "Email (SMTP - MailerSend):"
echo "- SMTP_HOST: smtp.mailersend.net"
echo "- SMTP_PORT: 587"
echo "- SMTP_SECURE: false"
echo "- SMTP_USER: MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net"
echo "- SMTP_PASSWORD: ✅ Set"
echo "- SMTP_FROM: noreply@optoplast.com"
echo ""
echo "🚀 Your app is now fully configured!"
echo ""
echo "📖 Next steps:"
echo "1. Wait 2-3 minutes for changes to propagate"
echo "2. Commit and push your changes (apphosting.yaml updated)"
echo "3. Firebase will automatically redeploy"
echo "4. Test authentication and user invitations"
echo ""
echo "💡 To test user invitations:"
echo "   1. Go to /dashboard/user-management"
echo "   2. Click 'Invite User'"
echo "   3. Enter email, name, and role"
echo "   4. Check 'Send invitation email'"
echo "   5. User will receive setup email"
