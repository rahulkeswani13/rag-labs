const activityPreviews = {
  'rag-basics': [
    'See how source text changes a factual reply.',
    'Choose the passages that answer the question.',
    'Separate a missed source from an unsupported claim.',
    'Trim context, add citations, and weigh wait against cost.',
    'Check claim support and stop when the sources fall short.',
  ],
  chunking: [
    'Split source text into passages that still make sense.',
    'Keep a complete thought together when cutting a source.',
    'Compare focused passages with the context they retain.',
    'Check when overlap carries a fact across a boundary.',
    'Keep headings and table labels with each passage.',
  ],
  embeddings: [
    'Match a question to an article with different wording.',
    'Keep the query model aligned with the indexed documents.',
    'Compare vector direction without letting length dominate.',
    'Weigh storage and compute against retrieval quality.',
    'Choose a model using results from labeled questions.',
  ],
  'vector-search': [
    'Find passages that match a question with different wording.',
    'Compare a full scan with an organized candidate search.',
    'Measure what a search shortcut misses.',
    'Keep results inside the right document filters.',
    'Compare index families against measured constraints.',
  ],
  'hybrid-rrf': [
    'Compare keyword and meaning searches, then inspect both lists.',
    'Combine ranked lists without adding unlike raw scores.',
    'Adjust how much each result list counts for your queries.',
    'Find where a missing result distorts a combined ranking.',
    'Choose a search mix from labeled query results.',
  ],
  reranking: [
    'Reorder retrieved passages before the answer is written.',
    'See when a closer read catches a distinction in wording.',
    'Decide how many passages deserve a second score.',
    'Compare a quality gain with the added response time.',
    'Check shortlist depth against quality and serving limits.',
  ],
  'query-rewrite': [
    'Restate a question without changing what the user asked.',
    'Draft a possible document to improve a short-query search.',
    'Search several views of an ambiguous question.',
    'Resolve a follow-up using the supplied conversation.',
    'Check retrieval results and preserve exact identifiers.',
  ],
  'eval-metrics': [
    'Separate missed evidence from unsupported answer claims.',
    'Build a reviewed set of questions and expected sources.',
    'Count relevant results and account for their rank.',
    'Monitor new requests, response time, and cost.',
    'Set separate release gates and compare a small rollout.',
  ],
  faithfulness: [
    'Inspect each factual claim against its supplied source.',
    'Check whether a citation supports the claim it names.',
    'Separate missing evidence from unsupported output.',
    'Compare an automated judgment with human review.',
    'Stop or state the gap when no source supports an answer.',
  ],
  'context-eng': [
    'Select only passages that help answer the question.',
    'Check how a passage’s position changes what gets used.',
    'Fit evidence within a text budget and inspect what is cut.',
    'Place evidence deliberately and track wait and input cost.',
    'Set rules that protect evidence during trimming.',
  ],
  'agentic-rag': [
    'Check a draft, then search again when evidence is missing.',
    'Specify what the next search must find before calling it.',
    'Plan dependent searches and check both results.',
    'Set a stopping point and account for each search.',
    'Evaluate the search path alongside the final answer.',
  ],
  production: [
    'Compare a small release with the current version before expanding.',
    'Set a target for how current retrieved facts need to be.',
    'Apply document access rules before retrieving source text.',
    'Reduce response cost while preserving required checks.',
    'Protect deployed systems and respond to a production incident.',
  ],
} as const satisfies Record<string, readonly [string, string, string, string, string]>

export function worldActivityPreview(worldId: string): string {
  return activityPreviews[worldId as keyof typeof activityPreviews]?.[0]
    ?? 'Activity details are unavailable.'
}

export function worldSummary(worldId: string): string {
  return worldSummaries[worldId] ?? 'Explore this topic through its source material and decisions.'
}

/** The authored altitude label without its Level number, for runner headers. */
export function towerAltitudeTitle(worldId: string, depth: number): string {
  return levelTitle(worldId, depth).replace(/^Level \d+\s+/, '')
}

export function levelActivityPreview(worldId: string, depth: number): string {
  if (!Number.isInteger(depth) || depth < 1 || depth > 5) return 'Activity details are unavailable.'
  return activityPreviews[worldId as keyof typeof activityPreviews]?.[depth - 1]
    ?? 'Activity details are unavailable.'
}
import { levelTitle } from '../game/progression/tower'

const worldSummaries: Record<string, string> = {
  'rag-basics': 'Find source passages that support an answer before the model writes it.',
  chunking: 'Split a source into passages retrieval can return without losing the subject.',
  embeddings: 'An embedding is a numeric representation of text. Compare text by meaning across different wording.',
  'vector-search': 'Search a collection for passages close to a question’s meaning.',
  'hybrid-rrf': 'Combine exact-term matches with results found by meaning.',
  reranking: 'Score a retrieved shortlist again so useful passages appear first.',
  'query-rewrite': 'Restate a query so retrieval can find its answer without changing the user’s intent.',
  'eval-metrics': 'Check retrieval coverage and answer support against reviewed questions.',
  faithfulness: 'Check whether each factual claim follows from the supplied source text.',
  'context-eng': 'Select, order, and trim evidence before the model reads it.',
  'agentic-rag': 'Search again when the first retrieved passage leaves an evidence gap.',
  production: 'Keep sources current and protected while meeting live operating limits.',
}
