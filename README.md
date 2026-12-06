# Deutsch täglich

Personal German practice app (PWA): speaking partner "Lena", lessons, word games, exercises, daily stories.

- AI: Groq free tier (Whisper for speech-to-text locked to German, GPT-OSS / Llama for Lena).
- Your Groq key is entered in the app and stays on your phone; `api/ai.js` only forwards requests.
- All learning history (conversations, mistakes, words, profile) is stored on the phone. Use Settings → Backup.

## Deploy (one command, from this folder)

    npx vercel deploy --prod

Then open the URL on your phone and choose "Add to Home Screen".
