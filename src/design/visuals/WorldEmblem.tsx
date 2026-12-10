interface WorldEmblemProps {
  worldId: string
  className?: string
}

/** A small, consistent line emblem for the course's twelve worlds. */
export function WorldEmblem({ worldId, className = 'h-6 w-6' }: WorldEmblemProps) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 32 32" {...common}>
      {worldId === 'rag-basics' && (
        <>
          <path d="M8 6.5h11l5 5V25H8z" />
          <path d="M19 6.5v5h5M12 16h8M12 20h5" />
          <path d="M5 12v14h14" />
        </>
      )}
      {worldId === 'chunking' && (
        <>
          <path d="M8 5.5h14l4 4V26H8z" />
          <path d="M22 5.5v4h4M11.5 13h11M11.5 17h5M11.5 21h11" />
          <path d="M6 14v14h14" />
        </>
      )}
      {worldId === 'embeddings' && (
        <>
          <circle cx="9" cy="11" r="2.5" />
          <circle cx="22.5" cy="8" r="2.5" />
          <circle cx="17" cy="23" r="2.5" />
          <path d="m11.4 10.5 8.6-1.8M10.5 13l5 7.8m3.7 0 2.4-10.2" />
        </>
      )}
      {worldId === 'vector-search' && (
        <>
          <circle cx="15" cy="16" r="10" />
          <circle cx="15" cy="16" r="5" />
          <circle cx="20.5" cy="11" r="1.8" />
          <path d="m18.7 12.8-2.3 2.3" />
        </>
      )}
      {worldId === 'hybrid-rrf' && (
        <>
          <path d="M7 8h5c4 0 4 8 8 8h5M7 24h5c4 0 4-8 8-8" />
          <path d="m21 12 4 4-4 4" />
          <circle cx="7" cy="8" r="1.5" />
          <circle cx="7" cy="24" r="1.5" />
        </>
      )}
      {worldId === 'reranking' && (
        <>
          <path d="M7 8h12M7 14h17M7 20h9M7 26h13" />
          <path d="m22 6 3 2-3 2M18 18l-3 2 3 2" />
        </>
      )}
      {worldId === 'query-rewrite' && (
        <>
          <path d="M8 8h16M8 13h11M8 18h8" />
          <path d="M20 18h4v7M24 25l-3-3m3 3 3-3" />
        </>
      )}
      {worldId === 'eval-metrics' && (
        <>
          <path d="M7 26V7M7 26h19" />
          <path d="M11 22v-6h4v6M18 22V11h4v11" />
          <path d="m11 11 4-3 4 1 5-4" />
        </>
      )}
      {worldId === 'faithfulness' && (
        <>
          <path d="M9 8h14v17H9zM12 12h8M12 16h4" />
          <path d="m15 21 2 2 4-5" />
        </>
      )}
      {worldId === 'context-eng' && (
        <>
          <path d="M10 7h15v6H10zM7 14h15v6H7zM10 21h15v5H10z" />
          <path d="M13 10h8M10 17h8M13 23.5h8" />
        </>
      )}
      {worldId === 'agentic-rag' && (
        <>
          <path d="M24.5 12A9 9 0 0 0 8 9l-2 2" />
          <path d="M6 7v4h4M7.5 20A9 9 0 0 0 24 23l2-2" />
          <path d="M26 25v-4h-4" />
          <circle cx="16" cy="16" r="2.2" />
        </>
      )}
      {worldId === 'production' && (
        <>
          <path d="M16 4.5 25 8v7c0 6-4.1 10.4-9 12.5C11.1 25.4 7 21 7 15V8z" />
          <path d="m12 16 2.7 2.7 5.5-6" />
        </>
      )}
      {!knownWorld(worldId) && <circle cx="16" cy="16" r="9" />}
    </svg>
  )
}

function knownWorld(worldId: string): boolean {
  return [
    'rag-basics',
    'chunking',
    'embeddings',
    'vector-search',
    'hybrid-rrf',
    'reranking',
    'query-rewrite',
    'eval-metrics',
    'faithfulness',
    'context-eng',
    'agentic-rag',
    'production',
  ].includes(worldId)
}
