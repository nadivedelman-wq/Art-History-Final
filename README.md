# ARTH 110 Final Exam Study Center

A local-first study website for an ancient art history final. It covers vocabulary, artworks, iconography of unfamiliar works, short answers, essays and a timed mock final. All progress stays in your browser.

Built with React + TypeScript + Vite. It needs no account or server. An optional local Node server adds AI practice feedback.

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npm run dev:web
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev:web` | Start the study site only (everything works offline) |
| `npm run dev` | Start the site **and** the optional AI-feedback server |
| `npm run build` | Type-check and build a static site into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm test` | Run unit and component tests (Vitest) |
| `npm run test:e2e` | Run browser tests (Playwright: desktop + mobile) |
| `npm run audit:content` | Validate content and print real counts, missing images and verify-flags |
| `npm run fetch:images` | Re-download pinned Wikimedia Commons images (dev only) |

## What's inside

| Page | Purpose |
| --- | --- |
| **Dashboard** | Real progress only: mastered / in progress / not attempted, items due, 7-day accuracy, mastery by unit, vocabulary heatmap, confusion pairs, previously weak topics |
| **Vocabulary** | Searchable, filterable glossary; comparison guides for commonly confused terms with schematic SVG diagrams; the official review-slide and 66-term midterm lists mapped to canonical terms |
| **Flashcards** | Definition→term or term→definition; flip and self-rate (keys `Space`, `1` `2` `3`) or typed recall with spelling tolerance |
| **Multiple Choice** | Adaptive sessions (5/10/15/25) across six question types, shuffled options, per-option explanations, optional confidence rating |
| **Word Bank** | Fill-in-the-blank sets using the bank (click or drag) or typed answers; confusable terms are never accepted |
| **Short Answer** | Prompts with rubrics, provisional offline concept checks, self-scoring, model answers |
| **Artwork Library** | Studied works with attributed images, zoom/fullscreen, cues, interpretation, uncertainty notes, self-test mode |
| **Iconography Lab** | Analysis of *unfamiliar* works with hidden identity, guided or timed four-step method, /20 rubric, observation→inference clues, attribute encyclopedia with cautions, "I've seen this" flag |
| **Essay Workshop** | Comparative prompts with autosave, word count, timer, outline box, revision history; /25 rubric, sample outlines, evidence bank and pitfalls revealed after submission |
| **Mock Final** | Configurable sections and time, exam vs practice mode, pause/resume (survives reload), editable weights clearly labeled as invented, objective and self-scored results reported separately |
| **Mistake Notebook** | Every wrong answer with the correct answer and explanation; auto-resolved by a later correct answer |
| **Settings & Data** | Theme, session size, AI opt-in, JSON export/import, reset (type `RESET` to confirm), explanation of the mastery rule |
| **Content Audit** | Live integrity checks and honest content counts |

### Mastery and scheduling

A term is **mastered** only after all of these:
- 3 correct answers in 3 different sessions;
- one correct answer at least 20 hours after the first correct one;
- the latest answer was correct, with no error in the last 3 days.

Or prove it directly: in the **Mastery Check** page, a term in progress is marked mastered when you answer two questions on it right on the first try (type the term from its definition, then pick its definition from four choices). A later wrong answer sends it back to in progress.

You can also mark terms you already know as mastered yourself (Mastery Check → “Already know some terms?”). Mastered terms come back as random spot checks in Cram Mode and the Mastery Check; a miss sends them back to in progress.

Progress is saved in your browser for the address you open (the local site always runs at http://localhost:5173). Updating with `git pull` does not erase it. To move progress between the local site and the hosted link, use Settings → Copy backup / Restore.

Terms you have never attempted are always shown as *not attempted*.

Scheduling works like this:
- A wrong answer returns in about 10 minutes.
- Each correct answer pushes the next review further out.
- Low-confidence correct answers grow more slowly.
- Queues put items in this order: overdue, repeatedly missed, low-confidence, new, then the rest.

The rule is implemented in `src/lib/store.ts` and `src/lib/scheduler.ts`.

## Content and sources: please read

- **No lecture slides or PDFs were provided.** Every definition, interpretation and model answer is general study material marked `general-study`, and none of them has a slide citation. Check anything surprising against your course notes.
- Misspellings on the slide were normalized, and the original labels are kept as aliases:
  - Wrap&weft → warp and weft
  - Budhisattva → bodhisattva
  - Narthrex → narthex
  - Rock-out → rock-cut. This one is **flagged to verify** with your slides.
  - "Clay press" is also flagged because its course-specific meaning is unknown.
- Mock-final weights are **invented**. They are not your professor's scheme.
- Offline feedback on writing is **provisional**: it checks for keywords and concepts and is not a grade. You score yourself against the rubric.
- **Images** are openly licensed files from Wikimedia Commons, pinned by exact file name in `scripts/image-picks.json`.
  - Each file's license and author were read from the Commons API and are shown under the image.
  - A work with no verified image shows a placeholder, never a substitute.
  - `npm run audit:content` lists the works that are still missing images.

Content lives in `src/content/`:
- `terms.ts`: canonical terms, aliases, slide mappings
- `artworks.ts`: library works
- `unseen.ts`: iconography practice works
- `attributes.ts`: attribute encyclopedia
- `comparisons.ts`
- `applicationMcqs.ts`
- `wordBank.ts`
- `shortAnswers.ts`
- `essays.ts`

Most multiple-choice questions are generated from terms and artworks in `src/lib/mcqGen.ts`. The generator never uses a term that overlaps the answer (e.g., vellum/parchment) as a distractor. After editing content, run `npm run audit:content` and `npm test`.

To add an image, follow these steps:
1. Add `"<artwork-or-unseen-id>": "File:<exact Commons file name>"` to `scripts/image-picks.json`.
2. Run the command below. Behind an HTTPS proxy on Node 22, prefix it with `NODE_USE_ENV_PROXY=1`.

```bash
npm run fetch:images
```

## Optional AI practice feedback

This feature is off by default, and the site is fully usable without it.

When enabled, short answers, essays and iconography analyses get a **Send for AI feedback** button. Each click sends only that prompt, its rubric and your answer through a small server on **your own computer** (`server/index.mjs`, which listens only on 127.0.0.1). The server holds the credential, so the web page never sees an API key.

The server treats your answer as data rather than instructions. It also caps scores at the rubric maximums and labels the result *"AI practice feedback — not your professor's grade."*

1. Give the server a Claude API credential. Sign in once:

   ```bash
   ant auth login   # or set ANTHROPIC_API_KEY
   ```

   If you use `ant auth login` instead of an API key, also set `AI_GRADER_ENABLE=1` so the server turns itself on. If Claude Code warns that its own `/login` is expiring, run `/login` first so it doesn't switch to this sign-in.

2. Choose a model by setting `AI_GRADER_MODEL` to a current Claude model ID (listed in Anthropic's model documentation), e.g. `export AI_GRADER_MODEL=<model-id>`.

3. Start the site together with the server:

   ```bash
   npm run dev
   ```

4. In the app, open **Settings**, tick the opt-in box, then press **Check local AI server**.

Optional environment variable:
- `AI_GRADER_PORT`: the server port (default `8787`).

## Data and privacy

- Progress is stored in `localStorage` under `arth110-study-center:v1`. Clearing site data deletes it, so use **Settings → Export progress** to keep a backup and **Import** to restore it or move it to another browser.
- Nothing leaves your computer unless you opt in to AI feedback **and** press the send button.

## Known limitations

- Content is general study material, not verified against your specific lectures (see above).
- Some works have no openly licensed image. The audit page lists them.
- Keyword-based checks cannot judge argument quality. Use them as prompts for self-review.
- Drag-and-drop in the word bank is mouse-only. Keyboard and touch users can tap a term, then tap a blank.
