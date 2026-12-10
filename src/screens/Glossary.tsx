import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { isOn } from '../config/features'
import { getGlossary } from '../design/GlossaryTip'
import { glossaryCoverage } from '../content/prerequisites'
import { worlds } from '../content'
import type { GlossaryEntry } from '../content/schema'
import { useProgress } from '../game/state/progress'

const EMPTY_LESSONS_SEEN: Record<string, number[]> = {}

function decodeAnchor(hash: string): string {
  try {
    return decodeURIComponent(hash.slice(1)).toLowerCase()
  } catch {
    return hash.slice(1).toLowerCase()
  }
}

function matchesQuery(entry: GlossaryEntry, query: string): boolean {
  const term = query.trim().toLocaleLowerCase()
  return !term || [entry.term, entry.tag, entry.shortDef, entry.longDef].some((value) => value.toLocaleLowerCase().includes(term))
}

export default function Glossary() {
  const location = useLocation()
  const navigate = useNavigate()
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search])
  const query = searchParams.get('q') ?? ''
  const requestedTopic = searchParams.get('topic') ?? 'all'
  const topicIds = useMemo(() => new Set(worlds.map(({ world }) => world.id)), [])
  const topic = requestedTopic === 'all' || topicIds.has(requestedTopic) ? requestedTopic : 'all'
  const lessonsSeen = useProgress((state) => state.lessonsSeen ?? EMPTY_LESSONS_SEEN) as Record<string, number[]>
  const glossary = useMemo(() => getGlossary().slice().sort((a, b) => a.term.localeCompare(b.term)), [])
  const anchorRef = useRef('')
  const handledHashRef = useRef('')

  const coverage = useMemo(() => {
    try {
      return glossaryCoverage(glossary, lessonsSeen)
    } catch {
      return { seen: 0, total: glossary.length, pct: 0 }
    }
  }, [glossary, lessonsSeen])

  const filtered = useMemo(
    () => glossary.filter((entry) => (topic === 'all' || entry.firstIntroduced.worldId === topic) && matchesQuery(entry, query)),
    [glossary, query, topic],
  )

  const entryByTag = useMemo(() => new Map(glossary.map((entry) => [entry.tag, entry])), [glossary])
  const worldNames = useMemo(() => new Map(worlds.map(({ world }) => [world.id, world.title])), [])

  const updateUrl = useCallback((nextQuery: string, nextTopic: string, preserveAnchor = false) => {
    if (!preserveAnchor) anchorRef.current = ''
    const next = new URLSearchParams(location.search)
    if (nextQuery.trim()) next.set('q', nextQuery)
    else next.delete('q')
    if (nextTopic !== 'all') next.set('topic', nextTopic)
    else next.delete('topic')
    const search = next.toString()
    navigate({
      pathname: location.pathname,
      search: search ? `?${search}` : '',
      hash: preserveAnchor ? location.hash : '',
    }, { replace: true })
  }, [location.hash, location.pathname, location.search, navigate])

  useEffect(() => {
    if (location.hash === handledHashRef.current) return
    handledHashRef.current = location.hash
    if (!location.hash) {
      anchorRef.current = ''
      return
    }
    const tag = decodeAnchor(location.hash)
    const target = entryByTag.get(tag)
    if (!target) return

    anchorRef.current = tag
    if ((topic !== 'all' && topic !== target.firstIntroduced.worldId) || !matchesQuery(target, query)) {
      updateUrl('', 'all', true)
    }
  }, [entryByTag, location.hash, query, topic, updateUrl])

  useEffect(() => {
    const tag = anchorRef.current
    if (!tag || !filtered.some((entry) => entry.tag === tag)) return
    const frame = window.requestAnimationFrame(() => {
      const details = document.getElementById(`${tag}-details`)
      if (details instanceof HTMLDetailsElement) details.open = true
      document.getElementById(tag)?.scrollIntoView({ block: 'start' })
      anchorRef.current = ''
    })
    return () => window.cancelAnimationFrame(frame)
  }, [filtered, location.hash, location.search])

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">RAG glossary</h1>
        <p className="mt-3 font-ui text-body leading-relaxed text-mid">
          Search terms used across the lessons. Each entry starts with a short definition; expand it for more context, related terms, and the lesson where it first appears.
        </p>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <label className="grid gap-1.5">
          <span className="font-ui text-sm font-semibold text-hi">Search terms</span>
          <input
            type="search"
            value={query}
            onChange={(event) => updateUrl(event.currentTarget.value, topic)}
            placeholder="Try embedding, chunk, or BM25"
            className="min-h-12 w-full rounded-sm border border-line bg-base px-3 font-ui text-body text-hi placeholder:text-mid focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
          />
        </label>
        <div className="flex gap-2">
          <Link to="/" className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-raised px-3 font-ui text-sm font-semibold text-mid hover:border-mid hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Map</Link>
          {isOn('spellbook') && <Link to="/spellbook" className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-raised px-3 font-ui text-sm font-semibold text-mid hover:border-mid hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Spellbook</Link>}
        </div>
      </div>

      <nav aria-label="Filter terms by topic" className="mt-5">
        <h2 className="font-ui text-sm font-semibold text-hi">Topics</h2>
        <select aria-label="Filter by topic" value={topic} onChange={(event) => updateUrl(query, event.currentTarget.value)} className="mt-2 min-h-11 w-full rounded-sm border border-line bg-raised px-3 font-ui text-body text-hi sm:hidden">
          <option value="all">All topics</option>
          {worlds.map(({ world }) => <option key={world.id} value={world.id}>{world.title}</option>)}
        </select>
        <div className="mt-2 hidden flex-wrap gap-2 sm:flex">
          <button
            type="button"
            aria-pressed={topic === 'all'}
            onClick={() => updateUrl(query, 'all')}
            className={`press min-h-11 rounded-sm border px-3 font-ui text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval ${topic === 'all' ? 'border-retrieval bg-retrieval/10 text-hi' : 'border-line bg-raised text-mid hover:border-retrieval hover:text-hi'}`}
          >All topics</button>
          {worlds.map(({ world }) => (
            <button
              key={world.id}
              type="button"
              aria-pressed={topic === world.id}
              onClick={() => updateUrl(query, world.id)}
              className={`press min-h-11 rounded-sm border px-3 font-ui text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval ${topic === world.id ? 'border-retrieval bg-retrieval/10 text-hi' : 'border-line bg-raised text-mid hover:border-retrieval hover:text-hi'}`}
            >{world.title}</button>
          ))}
        </div>
      </nav>

      <p role="status" aria-live="polite" className="mt-7 font-ui text-sm text-mid">{filtered.length} {filtered.length === 1 ? 'term' : 'terms'}{topic !== 'all' ? ` in ${worldNames.get(topic) ?? 'this topic'}` : ''}</p>
      <section aria-label="Glossary terms" className="mt-2">
        {filtered.length > 0 ? (
          <dl className="divide-y divide-line border-y border-line">
            {filtered.map((entry) => {
              const lessonKey = `${entry.firstIntroduced.worldId}-core`
              const seenDepths = Array.isArray(lessonsSeen[lessonKey]) ? lessonsSeen[lessonKey] : []
              const encountered = seenDepths.some((depth) => depth >= entry.firstIntroduced.depth)
              const worldName = worldNames.get(entry.firstIntroduced.worldId) ?? 'RAG lessons'
              return (
                <div key={entry.tag} id={entry.tag} className="scroll-mt-24 py-4 sm:py-5">
                  <dt className="font-display text-lg font-bold text-hi sm:text-xl">{entry.term}</dt>
                  <dd>
                    <p className="mt-1 max-w-3xl font-ui text-body leading-relaxed text-mid">{entry.shortDef}</p>
                    <details id={`${entry.tag}-details`} className="mt-2">
                      <summary className="press inline-flex min-h-11 cursor-pointer items-center rounded-sm font-ui text-sm font-semibold text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
                        More context, related terms, and lesson
                      </summary>
                      <div className="mt-2 max-w-3xl">
                        <p className="font-ui text-body leading-relaxed text-hi">{entry.longDef}</p>
                        <p className="mt-2 font-ui text-sm text-mid">First introduced in {worldName}, Level {entry.firstIntroduced.depth}.</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-ui text-sm font-semibold text-hi">Related terms</span>
                          {entry.related?.length ? entry.related.map((tag) => {
                            const related = entryByTag.get(tag)
                            return related ? (
                              <Link key={tag} to={{ pathname: '/glossary', search: location.search, hash: `#${related.tag}` }} className="inline-flex min-h-11 min-w-11 items-center font-ui text-sm text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">{related.term}</Link>
                            ) : null
                          }) : <span className="font-ui text-sm text-mid">No related entries</span>}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <Link to={`/world/${entry.firstIntroduced.worldId}/play/${entry.firstIntroduced.depth}`} className="press inline-flex min-h-11 items-center rounded-sm border border-retrieval bg-retrieval px-3 font-ui text-sm font-semibold text-on-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Open the lesson</Link>
                          <span className={`font-ui text-xs ${encountered ? 'text-evalmint' : 'text-mid'}`}>{encountered ? 'Encountered in a lesson' : 'Not encountered in a lesson yet'}</span>
                        </div>
                      </div>
                    </details>
                  </dd>
                </div>
              )
            })}
          </dl>
        ) : (
          <p className="border-y border-dashed border-line py-6 font-ui text-body text-mid">No terms match “{query}”. Try another search or choose All topics.</p>
        )}
      </section>

      <details className="mt-6 border-t border-line pt-2">
        <summary className="press flex min-h-11 cursor-pointer items-center font-ui text-sm font-semibold text-mid underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
          Encountered coverage · {coverage.seen} of {coverage.total} terms
        </summary>
        <p className="max-w-2xl py-2 font-ui text-sm leading-relaxed text-mid">
          This counts terms whose first-introduced lesson you have opened. It tracks exposure, not recall or mastery.
        </p>
      </details>
    </main>
  )
}
