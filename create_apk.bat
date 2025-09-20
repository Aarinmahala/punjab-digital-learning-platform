@echo off
title Punjab Digital Learning Platform - APK Creator
color 0B

echo.
echo ========================================
echo  PUNJAB DIGITAL LEARNING PLATFORM
echo  APK Creator - Government of Punjab
echo ========================================
echo.

echo [INFO] Your live website URL:
echo https://punjab-digital-learning-platform-d745eou28.vercel.app
echo.

echo [STEP 1] Opening APK generator website...
timeout /t 2 /nobreak >nul
start "" "https://webtoapk.com/"

echo.
echo [STEP 2] Instructions:
echo 1. The APK generator website should now be open in your browser
echo 2. Paste this URL in the input field:
echo    https://punjab-digital-learning-platform-d745eou28.vercel.app
echo 3. Click "Generate APK" or "Create App"
echo 4. Wait 2-3 minutes for APK generation
echo 5. Download the APK file (approximately 10-15 MB)
echo.

echo [STEP 3] Alternative generators (if first one doesn't work):
echo - AppsGeyser: https://appsgeyser.com/
echo - PWABuilder: https://pwabuilder.com/
echo - AppyPie: https://appypie.com/
echo.

echo [INFO] App Configuration:
echo - App Name: Punjab Digital Learning Platform
echo - Package Name: com.punjab.learning
echo - Category: Education
echo - Icon: Government emblem (will be auto-detected)
echo.

echo [STEP 4] After downloading APK:
echo 1. Transfer APK file to your Android device
echo 2. Enable "Install from Unknown Sources" in Android settings
echo 3. Tap the APK file to install
echo 4. Open the app and test login with demo credentials
echo.

echo [DEMO CREDENTIALS]
echo Admin: admin@nabha.edu / admin123
echo Teacher: teacher@nabha.edu / teacher123
echo Student: student@nabha.edu / student123
echo.

echo [SUCCESS] Your professional Punjab Government Learning App will be ready!
echo.

echo Press any key to open alternative APK generators...
pause >nul

echo.
echo Opening alternative APK generators...
timeout /t 1 /nobreak >nul
start "" "https://appsgeyser.com/"
timeout /t 2 /nobreak >nul
start "" "https://pwabuilder.com/"

echo.
echo All APK generators are now open in your browser.
echo Choose any one and use your website URL to create the APK.
echo.
echo Press any key to exit...
pause >nul
