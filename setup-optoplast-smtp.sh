#!/bin/bash

echo "📧 Setting up OPTOPLAST SMTP secrets for Firebase App Hosting"
echo "=============================================================="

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
echo "🎯 Setting up OPTOPLAST SMTP secrets for optoplast-50935"
echo ""

# OPTOPLAST Mail Server Configuration
echo "Setting SMTP_HOST..."
echo "mail.optoplast.co.za" | firebase apphosting:secrets:set SMTP_HOST

echo ""
echo "Setting SMTP_PORT..."
echo "587" | firebase apphosting:secrets:set SMTP_PORT

echo ""
echo "Setting SMTP_SECURE..."
echo "false" | firebase apphosting:secrets:set SMTP_SECURE

echo ""
echo "Setting SMTP_USER..."
echo "system@optoplast.co.za" | firebase apphosting:secrets:set SMTP_USER

echo ""
echo "Setting SMTP_PASSWORD..."
echo "System@2026" | firebase apphosting:secrets:set SMTP_PASSWORD

echo ""
echo "Setting SMTP_FROM..."
echo "noreply@optoplast.co.za" | firebase apphosting:secrets:set SMTP_FROM

echo ""
echo "🔑 Granting App Hosting access to SMTP secrets..."
echo ""

# Grant access to all SMTP secrets
SMTP_SECRETS=("SMTP_HOST" "SMTP_PORT" "SMTP_SECURE" "SMTP_USER" "SMTP_PASSWORD" "SMTP_FROM")

for secret in "${SMTP_SECRETS[@]}"; do
    echo "Granting access to: $secret"
    firebase apphosting:secrets:grantaccess $secret --backend=optoplast-cc
    if [ $? -eq 0 ]; then
        echo "✅ Access granted to $secret"
    else
        echo "⚠️  Failed to grant access to $secret (it might already have access)"
    fi
done

echo ""
echo "✅ All OPTOPLAST SMTP secrets set and access granted! Verifying..."
firebase apphosting:secrets:list

echo ""
echo "🎉 OPTOPLAST SMTP Setup completed!"
echo ""
echo "📋 Summary of SMTP secrets set:"
echo "- SMTP_HOST: mail.optoplast.co.za"
echo "- SMTP_PORT: 587"
echo "- SMTP_SECURE: false"
echo "- SMTP_USER: system@optoplast.co.za"
echo "- SMTP_PASSWORD: ✅ Set"
echo "- SMTP_FROM: noreply@optoplast.co.za"
echo ""
echo "📖 Next steps:"
echo "1. Wait 2-3 minutes for changes to propagate"
echo "2. Commit and push your changes"
echo "3. Firebase will automatically redeploy"
echo "4. Test user invitation emails"
echo ""
echo "💡 To test user invitations:"
echo "   1. Go to /dashboard/user-management"
echo "   2. Click 'Invite User'"
echo "   3. Enter email, name, and role"
echo "   4. Check 'Send invitation email'"
echo "   5. User will receive setup email from noreply@optoplast.co.za"