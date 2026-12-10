import type { WorldMeta } from './schema'

export interface WorldCatalogEntry {
  world: WorldMeta
}

/** Lightweight world identity metadata for screens that do not need lesson content. */
export const worldCatalog = [
  {
    "world": {
      "id": "rag-basics",
      "order": 1,
      "title": "Retrieval-Augmented Generation (RAG)",
      "blurb": "Find relevant sources before generating factual answers.",
      "hue": "retrieval",
      "objective": "Retrieve supporting evidence before answering, and keep claims grounded in sources."
    }
  },
  {
    "world": {
      "id": "chunking",
      "order": 2,
      "title": "Chunking",
      "blurb": "Split documents so lookup can fetch a chunk that still makes sense.",
      "hue": "generation",
      "objective": "Cut stand-alone chunks. Size, overlap, and headings are later altitudes of the same job."
    }
  },
  {
    "world": {
      "id": "embeddings",
      "order": 3,
      "title": "Embeddings",
      "blurb": "Use embeddings to compare text by meaning across different wording.",
      "hue": "evalmint",
      "objective": "Evaluate embeddings on your queries, then keep model versions and indexes aligned."
    }
  },
  {
    "world": {
      "id": "vector-search",
      "order": 4,
      "title": "Vector Search",
      "blurb": "Find the nearest document chunks without scoring the full collection for every query.",
      "hue": "agentic",
      "objective": "Find nearby points. Indexes, approximate search, filters, and scale come later."
    }
  },
  {
    "world": {
      "id": "hybrid-rrf",
      "order": 5,
      "title": "Hybrid Search",
      "blurb": "Combine exact-term and meaning-based retrieval in one ranked result list.",
      "hue": "medal",
      "objective": "Compare retrieval methods, fuse ranked results, and evaluate weights on labeled queries."
    }
  },
  {
    "world": {
      "id": "reranking",
      "order": 6,
      "title": "Reranking",
      "blurb": "Re-score a candidate shortlist so the generator sees useful documents first.",
      "hue": "retrieval",
      "objective": "Improve how retrieved candidates are ordered for generation."
    }
  },
  {
    "world": {
      "id": "query-rewrite",
      "order": 7,
      "title": "Query rewriting",
      "blurb": "Restate a query so retrieval finds the documents that answer it.",
      "hue": "generation",
      "objective": "Rewrite user queries faithfully so retrieval can find the right documents."
    }
  },
  {
    "world": {
      "id": "eval-metrics",
      "order": 8,
      "title": "Eval metrics",
      "blurb": "Compare retrieval coverage and claim support against labeled questions.",
      "hue": "evalmint",
      "objective": "Build repeatable checks for RAG quality before and after a change."
    }
  },
  {
    "world": {
      "id": "faithfulness",
      "order": 9,
      "title": "Faithfulness",
      "blurb": "Support every claim with retrieved context, or state what is missing and stop.",
      "hue": "evalmint",
      "objective": "Check claim support first, then citations, failure types, judge quality, and answer-time guards."
    }
  },
  {
    "world": {
      "id": "context-eng",
      "order": 10,
      "title": "Context engineering",
      "blurb": "Select relevant retrieved chunks, place them deliberately, and trim them to fit the prompt.",
      "hue": "agentic",
      "objective": "Select evidence. Test position. Set a budget. Define a policy."
    }
  },
  {
    "world": {
      "id": "agentic-rag",
      "order": 11,
      "title": "Agentic RAG",
      "blurb": "Look up, write, check, and look again when a gap remains.",
      "hue": "retrieval",
      "objective": "Add a second look after a check. Plans, hops, stops, and path scores come later."
    }
  },
  {
    "world": {
      "id": "production",
      "order": 12,
      "title": "Production RAG",
      "blurb": "Ship only when the two jobs hold for live users.",
      "hue": "generation",
      "objective": "Send a small live slice, compare results, and expand safely."
    }
  }
] satisfies readonly WorldCatalogEntry[]
