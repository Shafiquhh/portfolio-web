# Portfolio — solodev

A one-page portfolio built with Next.js + TypeScript, showing a timeline of
five shipped projects from oldest to newest. The Notes Summarizer project
is embedded and actually works, calling Gemini through a serverless API route.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add a Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   Get a free key at [Google AI Studio](https://aistudio.google.com/).
   **Use a fresh key here** — don't reuse a key that's ever been hardcoded
   or shared elsewhere.

3. Run locally:
   ```bash
   npm run dev
   ```

## Deploying (Vercel)

1. Push this repo to GitHub (the `.env.local` file is gitignored, so your
   key won't be committed).
2. Import the repo into [Vercel](https://vercel.com/new).
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
4. Deploy. The `/api/summarize` route runs as a serverless function, so no
   separate backend hosting is needed.

## Notes on the embedded demo

- Input is capped at 3,000 characters and the submit button has a 10-second
  client-side cooldown after each request. This isn't full rate limiting,
  just a cheap guard against accidental repeated calls burning through the
  free-tier daily quota.
- The API key only ever lives server-side (in the API route) — it's never
  exposed to the browser.

## Editing project content

All project copy, links, and stack tags live in `app/data/projects.ts` —
edit that file to add, remove, or update timeline entries.
