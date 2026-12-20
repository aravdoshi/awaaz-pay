# Awaaz Pay

A talking UPI practice app for blind and low-vision people, built for the 1M1B Impact Project.
It speaks every screen in English, Hindi or Marathi and uses only practice money. No real payments are made.

**Project site:** https://aravdoshi.github.io/awaaz-pay/ · **Watch the demo:** https://youtube.com/shorts/NbL6yriiHiI · **Project video:** https://youtu.be/FbIOv2KhOVw

## Get the app
Every push to `main` builds a new Android APK. Download it from the **Releases** section of this repository
and open it on an Android phone (allow "Install unknown apps" for your browser or Files app when asked).

## How it is built
- `src/app.jsx` – the whole app (React), `src/native.js` – phone voice, voice commands and back button
- `npm run build` – builds `www/` for the Android app and `dist/awaaz-pay.html` for the web version
- `android/` – Capacitor Android project; `.github/workflows/android.yml` builds the APK on GitHub
- `scripts/make_icons.py` – draws the app icon and splash screen

## Practice rules
Any 4-digit PIN works, 0000 shows a wrong PIN, and paying more than the balance fails.
Real shop UPI QR codes can be scanned; the app reads the shop name but never sends real money.
