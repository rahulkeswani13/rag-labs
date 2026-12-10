import { Link } from 'react-router-dom'
import { getGlossary } from './GlossaryTip'

function escaped(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function Definitions({ texts }: { texts: readonly string[] }) {
  const text = texts.join(' ')
  const entries = getGlossary().filter((entry) =>
    [entry.tag, entry.term].some((term) => new RegExp(`\\b${escaped(term)}\\b`, 'i').test(text)),
  )
  if (entries.length === 0) return null
  return (
    <details className="rq-definitions">
      <summary>Definitions <span className="text-mid">({entries.length})</span></summary>
      <dl>
        {entries.map((entry) => <div key={entry.tag}>
          <dt><Link to={`/glossary#${entry.tag}`}>{entry.term}</Link></dt>
          <dd>{entry.shortDef}</dd>
        </div>)}
      </dl>
    </details>
  )
}
