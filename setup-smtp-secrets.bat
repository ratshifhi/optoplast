@echo off
echo ====================================================
echo Setting up SMTP secrets for Firebase App Hosting
echo ====================================================
echo.

REM Check if Firebase CLI is installed
where firebase >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Firebase CLI not found. Installing...
    npm install -g firebase-tools
)

REM Use the correct project
firebase use optoplast-50935

echo.
echo Setting up SMTP secrets for optoplast-50935
echo.

REM Set SMTP secrets
echo Setting SMTP_HOST...
echo smtp.mailersend.net | firebase apphosting:secrets:set SMTP_HOST

echo.
echo Setting SMTP_PORT...
echo 587 | firebase apphosting:secrets:set SMTP_PORT

echo.
echo Setting SMTP_SECURE...
echo false | firebase apphosting:secrets:set SMTP_SECURE

echo.
echo Setting SMTP_USER...
echo MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net | firebase apphosting:secrets:set SMTP_USER

echo.
echo Setting SMTP_PASSWORD...
echo mssp.L9Rpjs7.z3m5jgrjm5z4dpyo.AkdAgAb | firebase apphosting:secrets:set SMTP_PASSWORD

echo.
echo Setting SMTP_FROM...
echo noreply@optoplast.com | firebase apphosting:secrets:set SMTP_FROM

echo.
echo ====================================================
echo Granting App Hosting access to SMTP secrets...
echo ====================================================
echo.

firebase apphosting:secrets:grantaccess SMTP_HOST --backend=optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_PORT --backend=optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_SECURE --backend=optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_USER --backend=optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_PASSWORD --backend=optoplast-cc
firebase apphosting:secrets:grantaccess SMTP_FROM --backend=optoplast-cc

echo.
echo ====================================================
echo Verifying secrets...
echo ====================================================
firebase apphosting:secrets:list

echo.
echo ====================================================
echo SMTP Setup completed!
echo ====================================================
echo.
echo Summary of SMTP secrets set:
echo - SMTP_HOST: smtp.mailersend.net
echo - SMTP_PORT: 587
echo - SMTP_SECURE: false
echo - SMTP_USER: MS_LmysmF@test-pzkmgq7qrnnl059v.mlsender.net
echo - SMTP_PASSWORD: [SET]
echo - SMTP_FROM: noreply@optoplast.com
echo.
echo Next steps:
echo 1. Wait 2-3 minutes for changes to propagate
echo 2. Commit and push your changes
echo 3. Firebase will automatically redeploy
echo 4. Test user invitation emails
echo.
pause
