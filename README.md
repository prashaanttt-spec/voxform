# VoxForm

Made by Prashant Singh Mandal

**Talk to your forms.** — Voice-first, accessible form filler that turns natural English or Hindi speech into structured form entries.

Challenge 3: Human-AI Interaction

## Why VoxForm?

Traditional web forms force people into rigid boxes, repetitive tabbing, and tiny mobile keyboards—creating real barriers for users who find typing difficult, prefer speaking in Hindi, or rely on screen readers. VoxForm rethinks this interaction with a voice-first, accessibility-first conversational UI: you speak one natural sentence, the app extracts the structured fields, fills the form automatically, reads the result back aloud, and lets you confirm or correct any field by voice or keyboard.

## Features

- **Voice-First Input**: Speak naturally in English (`en-IN`) or Hindi (`hi-IN`) using the Web Speech API.
- **Spoken Email & Phone Normalization**: Automatically converts spoken email phrases in English and Hindi (such as `"rahul at the rate gmail dot com"` or `"राहुल एट जीमेल डॉट कॉम"`) into clean `name@domain.com` addresses via `normalizeSpokenEmail`, and converts spoken digits (`"nine eight seven..."` / `"नौ आठ सात..."`) into 10-digit Indian mobile numbers via `normalizeSpokenPhone` (after extraction and on input blur).
- **Full Keyboard & Typing Parity**: Type or paste natural text into the fallback box and click **Extract**—every voice feature has a non-voice alternative.
- **Spoken Confirmation**: Reads back the filled fields using `speechSynthesis` so users can verify without scanning the screen.
- **Accessible by Design**: Semantic HTML, `aria-live="polite"` status announcements, `aria-invalid` / `aria-describedby` error wiring, 44px+ touch targets, 3px focus outlines, `prefers-reduced-motion`, and `prefers-color-scheme` (midnight-and-gold dark theme + ivory-and-gold light theme).
- **Secure Backend**: Gemini API key stays strictly server-side in a Netlify Function with strict input length limits, prompt-injection hardening, and schema-validated JSON output.

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, and ES Modules (zero frontend frameworks)
- **Backend**: Netlify Functions (Node.js `fetch` to Gemini REST API, no SDK)
- **AI & Tooling**: Built with Google Antigravity and the Gemini API (`gemini-3.5-flash-lite` default, `responseMimeType: application/json` + `responseSchema`)
- **Testing**: Vitest (sole dev dependency)

## Environment Variables

Create a `.env` file (or set these in Netlify):

- `GEMINI_API_KEY`: Your Google Gemini API key (required)
- `GEMINI_MODEL`: Gemini model name (optional, defaults to `gemini-3.5-flash-lite`)

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run with Netlify CLI (so `/.netlify/functions/extract` is served locally):
   ```bash
   npx netlify dev
   ```
   Open the local URL shown by Netlify CLI.

## Running Tests

```bash
npm test
```

## Deploying to Netlify

1. Push this repository to GitHub.
2. In Netlify, click **Add new site** -> **Import an existing project** and select your repository.
3. Netlify will automatically detect `netlify.toml` (publish directory `.`, functions directory `netlify/functions`).
4. In **Site configuration -> Environment variables**, add:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (e.g. `gemini-3.5-flash-lite`)
5. Deploy the site.

## Accessibility

- One `<h1>`, semantic `<header>`, `<main>`, `<footer>`, `<form>`, and `<fieldset>`/`<legend>` landmarks.
- Skip-to-content link and logical keyboard tab order.
- Base font size `18px`, WCAG AA color contrast in both dark and light modes, and `44px` minimum touch targets.
- Graceful fallback notice when `SpeechRecognition` is unsupported (e.g., Firefox) or microphone permission is denied.
