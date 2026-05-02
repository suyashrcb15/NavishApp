
# Navish Web — Road Sign Translator (Web version)

This project is a browser-based prototype that:
- Accepts uploaded or camera-captured images
- Extracts text using Tesseract.js (runs in the browser)
- Translates the text using LibreTranslate public endpoint (replace with your preferred service)
- Speaks the translated text using the Web Speech API

**What's included**
- React + Vite app
- Tesseract OCR integration (eng + hin)
- Translation placeholder using LibreTranslate
- Web Speech API TTS
- Tailwind CSS for styling

**How to run (locally)**

1. Install dependencies:
   ```
   npm install
   ```

2. Run dev server:
   ```
   npm run dev
   ```

3. Open the URL printed by Vite (usually http://localhost:5173)

**Notes / Next steps**
- Replace translation endpoint with a paid API (Google Translate or your preferred option) and secure API keys on a backend.
- Tesseract language packs are loaded in the browser; for better accuracy and smaller bundles, consider server-side OCR or hosting language data.
- For production use, add error handling, accessibility improvements, and offline capabilities.

