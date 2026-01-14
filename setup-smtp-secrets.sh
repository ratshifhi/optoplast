#!/bin/bash

echo "📧 Setting up SMTP secrets for Firebase App Hosting"
echo "===================================================="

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
echo "🎯 Setting up SMTP secrets for optoplast-50935"
echo ""

# MailerSend SMTP Configuration
echo "Setting SMTP_HOST..."
echo "smtp.mailersend.net" | firebase apphosting:secrets:set SMTP_HOST

echo ""
echo "Setting SMTP_PORT..."
echo "587" | firebase apphosting:secrets:set SMTP_PORT

echo ""
echo "Setting SMTP_SECURE..."
echo "false" | firebase apphosting:secrets:set SMTP_SECURE

echo ""
echo "Setting SMTP_USER..."
echo "MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net" | firebase apphosting:secrets:set SMTP_USER

echo ""
echo "Setting SMTP_PASSWORD..."
echo "mssp.L9Rpjs7.z3m5jgrjm5z4dpyo.AkdAgAb" | firebase apphosting:secrets:set SMTP_PASSWORD

echo ""
echo "Setting SMTP_FROM..."
echo "noreply@optoplast.com" | firebase apphosting:secrets:set SMTP_FROM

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
echo "✅ All SMTP secrets set and access granted! Verifying..."
firebase apphosting:secrets:list

echo ""
echo "🎉 SMTP Setup completed!"
echo ""
echo "📋 Summary of SMTP secrets set:"
echo "- SMTP_HOST: smtp.mailersend.net"
echo "- SMTP_PORT: 587"
echo "- SMTP_SECURE: false"
echo "- SMTP_USER: MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net"
echo "- SMTP_PASSWORD: ✅ Set"
echo "- SMTP_FROM: noreply@optoplast.com"
echo ""
echo "📖 Next steps:"
echo "1. Update apphosting.yaml to include SMTP secrets"
echo "2. Wait 2-3 minutes for changes to propagate"
echo "3. Commit and push your changes"
echo "4. Firebase will automatically redeploy"
echo "5. Test user invitation emails"
