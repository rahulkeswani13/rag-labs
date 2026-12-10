# RAG Labs

**Learn retrieval-augmented generation (RAG) by running it.**

RAG Labs is a free browser game with **60 hands-on labs across 12 worlds**.
See how a system finds source passages, how those passages shape an answer,
and how to tell when either step goes wrong.

**[Play RAG Labs](https://rag-labs.vercel.app/)**

No account required. Your progress is saved in the browser you play in.

## How to play

1. **Start with RAG Basics** or pick any world from the interactive globe or learning path.
2. **Try a lab.** Read a short explanation, change a setting or inspect the evidence, and see how the result changes. Then apply the idea in a scenario and two quiz questions.
3. **Keep going at your pace.** Each world has five levels. Return to Home to continue, or use Review to revisit missed questions.

## Screenshots

| Explore the concept globe | Browse the learning path |
|---|---|
| ![RAG Labs home with the interactive concept globe](docs/ui-home.png) | ![Full learning path through all 12 worlds](docs/ui-journey.png) |

| Choose a level | Work through a lab |
|---|---|
| ![RAG Basics world with five levels and a recommended next step](docs/ui-tower.png) | ![Reranking lab with controls beside ranked source passages](docs/ui-reranking-lab.png) |

![Medal cabinet with six sample achievements unlocked](docs/medals.png)

*The medal cabinet is available behind the `medals` feature flag for now and is hidden in the default game. This screenshot shows sample progress.*

## What you can learn

- **Find better sources.** Split documents into useful passages, compare keyword and semantic search, and see when reranking brings a better source to the top.
- **Build better-supported answers.** Rewrite a query, choose what context to include, and check whether an answer’s claims are supported by its sources.
- **Evaluate and troubleshoot.** Practice measuring retrieval quality, deciding when to search again, and diagnosing simulated production incidents.

Use the **Glossary** to look up a term or try the **X feed case study** to see
how ranking choices affect a fictional feed.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Zustand · Zod · Vitest · Playwright

## Case study attribution

The X feed exercise uses fictional posts and a simplified scoring model based
on the published [X algorithm](https://github.com/xai-org/x-algorithm/tree/4c5cfe8f07f1c76d4f04277e803f20e6039f5191),
released under the [Apache License 2.0](https://github.com/xai-org/x-algorithm/blob/4c5cfe8f07f1c76d4f04277e803f20e6039f5191/LICENSE).
RAG Labs is independent of X.
