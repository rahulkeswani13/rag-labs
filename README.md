# 🦝 RAG Labs

**Learn retrieval-augmented generation (RAG) by running it.**

RAG Labs is a free browser game with **60 hands-on labs across 12 worlds**.
Start with how a system finds and uses source passages, then work up to
evaluating and debugging production RAG systems. Explore the interactive
concept globe or follow the learning path in order.

The game runs entirely in the browser. Progress is saved on your device, and
playing requires no account or backend.

[Play RAG Labs](https://rag-labs.vercel.app/)

## Screenshots

| Home · concept globe | Home · learning path |
|---|---|
| ![Concept globe above Start](docs/ui-home.png) | ![Full home page and learning path](docs/ui-journey.png) |
| The globe leads on desktop and mobile. | Start/Continue leads into the 12-world path. |

| RAG · depth tower | Reranking lab |
|---|---|
| ![RAG levels and recommended next action](docs/ui-tower.png) | ![Reranking workspace](docs/ui-reranking-lab.png) |
| Five altitudes with activity previews and a recommended next level. | World 6, level 5. Setup and requirements beside the selected query's evidence. |

## The game

- **12 worlds** — RAG basics → chunking → embeddings → vector search → hybrid/RRF →
  reranking → query rewriting/HyDE → evaluation → faithfulness → context engineering →
  agentic RAG → production RAG.
- **Five levels per world.** Each level adds one idea.
- **Level loop:** read two short explanations, run a lab on the course corpus,
  then apply what you learned in a scenario and two quiz questions. Labs use
  recorded answers where needed, so you can inspect the exact evidence.
- **Home:** a spatial globe of the course's own lesson and glossary embeddings, then Start/Continue and an illustrated learning path through twelve worlds. All worlds are open. Inside a world, level *n* opens after level *n − 1* is cleared (World 1 opens all five).
- **Level navigation:** a labeled clickable activity trail shows the current step and what remains. Revisit completed work without losing drafts or submitted feedback; required checks still guard forward navigation.
- **Review and incidents:** revisit missed questions on a spaced schedule, look
  up terms in the glossary, and practice diagnosing eight simulated RAG incidents.
- **X feed case study:** explore retrieval and ranking in a fictional mini-feed
  based on published scoring logic.

The globe-first Home, learning path, and lab workspace are on `main` following
[PR #34](https://github.com/rahulkeswani13/rag-labs/pull/34). The
[UI acceptance notes](docs/ui-acceptance.md) record the verification. The
[launch plan](docs/rag-quest-10-10.md) tracks the tester preview, daily challenge,
sharing, feedback, and final launch QA. Optional features, including boss
battles and mock interviews, are controlled by
[`src/config/features.ts`](src/config/features.ts).

## Stack

Vite · React 19 · TypeScript strict · Tailwind v4 · Zustand (persisted, versioned,
migrating) · zod · Vitest · Playwright. Pure static output — no server.

## Run it

```bash
npm install
npm run dev          # play locally
```

### Quality gates

```bash
npm run build        # typecheck + production build
npm run lint         # oxlint
npm test             # vitest units (engine math, streaks, quests, medals, readiness)
npx playwright install chromium     # one-time browser install
npm run test:e2e                     # browser regression suite
npm run validate                    # validate all world content
node --import tsx scripts/check-labs.ts # real-data and synthetic feed goal reachability
npm run validate:x-sources            # online HTTP check for pinned X source files
```

## Deploy

### Vercel

Import the GitHub repo as a Vite project with the repository root as the root
directory. The production branch is `main`. [`vercel.json`](vercel.json) sets
the build command to `npm run build`, the output to `dist`, and the route
fallback for direct links to lessons. The standard build needs no environment
variables.

After deploying, open Home, load and refresh `/world/rag-basics/play/1`, and run
the first lab to confirm the course data loads.

### Cloudflare Pages

Use `npm run build` as the build command and `dist` as the output directory. For a CLI deployment, replace `YOUR_PAGES_PROJECT` with your Cloudflare Pages project name.

```bash
npx wrangler login
npx wrangler pages deploy dist --project-name YOUR_PAGES_PROJECT
```

SPA fallback ships via `public/_redirects`.

## Design notes

- **Signature elements:** the course's real embedding globe (all-MiniLM-L6-v2,
  then PCA) and an illustrated path through twelve named worlds.
  World markers use the existing projected centroids inside the sphere; a
  compact index reaches every world without rotation.
- Tokens only (`--rq-*`). Theme follows the system, or an explicit light or dark
  choice. Bricolage Grotesque / Instrument Sans / JetBrains Mono. Motion is
  transform/opacity-only, exits faster than entries, nothing enters from
  scale(0). `prefers-reduced-motion` is respected.
- Full keyboard playability (1–9 to answer, ⏎ to submit), ≥44px touch targets,
  visible focus rings.

## License / attribution

Game concept, code, and fictional feed content were authored with an AI pair-programmer.
Sounds are synthesized in WebAudio at runtime.

The optional [X feed case study](https://github.com/xai-org/x-algorithm/tree/4c5cfe8f07f1c76d4f04277e803f20e6039f5191)
explains public architecture and published parameter defaults from
`xai-org/x-algorithm` at commit `4c5cfe8f07f1c76d4f04277e803f20e6039f5191`
(checked 2026-09-26). Source: xai-org/x-algorithm,
[Apache License 2.0](https://github.com/xai-org/x-algorithm/blob/4c5cfe8f07f1c76d4f04277e803f20e6039f5191/LICENSE).
The lesson text, diagrams, and fictional mini-feed are original; no X posts or
source code are included. The browser lab uses precomputed Float32 binary
embeddings from all-MiniLM-L6-v2 for invented posts and viewers. Completion of
each viewer feed is saved in this browser. It does not predict X reach.
Not affiliated with or endorsed by X Corp.
