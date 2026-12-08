# Yomiori (読織)

Yomiori is a web and Android reader for Thai-translated Japanese light novels and web novels. It converts plain chapter text into structured JSON so dialogue lines show each speaker's name badge, accent color, and avatar while keeping a clean vertical reading flow.

- Web reader: https://phongsathondev.github.io/Yomiori/
- Android APK: https://github.com/PhongsathonDev/Yomiori/releases/latest

## How it works

Web novels often stack long runs of unattributed dialogue, making it hard to track who is speaking. Yomiori splits each chapter into four block types (`narration`, `dialogue`, `scene_break`, and `illustration`) linked to a per-novel character roster (`characters.json`).

During local development, clicking any speaker badge in the web reader opens a quick-fix popover to reassign the speaker, switch a line to narration, or create a new character and save the JSON directly to disk. The production site on GitHub Pages is static and read-only.

## Project structure

- `reader-web/`: React, TypeScript, and Vite web reader with local dev-mode editing middleware. Production builds export both the web app and a static JSON/image CDN to GitHub Pages.
- `reader-mobile/`: React Native and Expo Android reader using React Navigation. Reads bundled or downloaded chapters offline via `expo-file-system` and stores reading progress in `AsyncStorage`.
- `novels_source/`: Raw novel sources, metadata, and illustrations used by the source-preserving conversion pipeline (`reader-web/scripts/conversion-pipeline.mjs`).

## Local setup

### Web reader

From `reader-web/`:

```sh
npm ci
npm run dev
```

Useful commands in `reader-web/`:

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Oxlint checks |
| `npm test` | Run web and conversion tests |
| `npm run build` | Type-check, build Vite app, and export `dist/data/` CDN |

### Mobile app

From `reader-mobile/`:

```sh
npm ci
npm start
```

Useful commands in `reader-mobile/`:

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Run TypeScript check |
| `npm run lint` | Run Expo ESLint checks |
| `npm test` | Run Jest unit tests |

See [MOBILE_GUIDE.md](MOBILE_GUIDE.md) for EAS Android APK builds and release steps.

## Documentation

- [AGENTS.md](AGENTS.md): Repository entry point and delivery workflow
- [SYSTEM_BLUEPRINT.md](SYSTEM_BLUEPRINT.md): System architecture and JSON schema
- [MOBILE_GUIDE.md](MOBILE_GUIDE.md): Mobile setup and Android APK release process
- [AI_CONVERSION_GUIDE.md](AI_CONVERSION_GUIDE.md): Chapter conversion and publishing protocol
- [CONTEXT.md](CONTEXT.md): Product vocabulary
