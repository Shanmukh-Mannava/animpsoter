# Anime Imposter

A pass-and-play social deduction party game for anime fans. One phone, one secret anime word, one imposter who has to bluff. Built as an offline-ready Vite + React + TypeScript PWA.

## How it plays

1. Add three or more players and pick one or more decks.
2. Pass the phone around. Each player holds to reveal their card: everyone sees the same anime word except the imposter, who may get a vague clue.
3. Talk it out while the timer fills, then vote, either one player at a time or as a group.
4. A caught imposter gets one last chance to steal the win by guessing the word.

## Decks

240 built-in words with hints across eight decks: Shonen Legends, Dark & Seinen, Isekai & Fantasy, Romance & Slice of Life, Sports & Hype, Ghibli & Anime Films, Iconic Characters, and Powers, Weapons & Lore.

## Hidden commands

Tap the logo on the home screen, then type:

- `settings` for game settings (players, imposters, round time, hints, voting style).
- `senpai` for the Gemini setup. This is the only place the API key is ever shown.

With a free [Google AI Studio](https://aistudio.google.com/apikey) key saved, the deck picker gains a generator that builds a custom 24-word deck from any prompt ("Studio Trigger", "JoJo Stands", ...). The key stays in your browser's `localStorage` and is only sent to Google.

## Development

```bash
npm install
npm run dev        # local dev server
npm run test:run   # unit tests
npm run build      # type-check and production build
```

The visual system lives in `tailwind.config.js` (colour tokens) and `src/index.css` (panels, buttons, fields, motion). Motion is driven by GSAP (installed locally from npm, so it works offline): `src/lib/fx.ts` holds the shared effects (slam, shake, flash, focus lines, confetti burst), `src/components/Screen.tsx` does the slash-wipe screen entrance, and each screen adds its own timeline.

## Changelog

### 2026-12-09
- Redesigned UI with transparent liquid frosted glass surfaces, ambient refractive light orbs, local GSAP animations, and secret emblem commands (`settings` and `senpai`).

### 2026-12-10
- Strictly isolated Gemini API key settings to the secret `senpai` command, removed API prompts from normal Settings and Play flows, and refined the Game Settings UI with purposeful local GSAP transitions.
- Replaced the frosted-glass look with a flat manga-panel design and a bundled display font; GSAP is gone, all motion is CSS.
- `senpai` now opens a dedicated Gemini screen instead of stacking it above the game settings, which no longer appear there.
- Simplified game settings (compact rows, a switch for hints, a single round-time suggestion) and merged the two voting screens.
- Removed leftover files: stale screenshot, Caddy example config and unused locale strings.
- Trimmed project tooling: removed ESLint, CI workflow, icon source folder and agent notes; merged tsconfig files and inlined the PostCSS config.
- Play screen redesigned (left-aligned, equal-width timer digits that no longer jitter); tie revotes are now labelled and pre-select the only option; hard shadows are no longer clipped in lists.

### 2026-12-10 (build-1)
- Credits and licence now read Shanmukh; the fallback build id is `build-1`.
- GSAP is back, installed locally (`npm i gsap`): slash-wipe screen transitions, per-letter name slams, timelines on every screen, rumbling hold-to-reveal with confetti, urgent shaking countdown, stamped vote verdicts, round-end explosions, drifting screentone and floating sparkles. All of it switches off with the OS "reduce motion" setting.
