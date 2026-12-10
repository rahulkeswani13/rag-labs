import type { LabDefinition } from '../../content/labs/types'
import type { LabEvaluation } from '../../game/engine/labs/types'
import { formatLabMetric, formatLabTarget } from './lab-format'

const origins: Record<string, string> = {
  measured: 'Measured', recorded: 'Recorded', estimated: 'Estimated', derived: 'Derived', unavailable: 'Unavailable',
}

export function LabQuerySelector({ lab, selectedQueryId, onSelect }: {
  lab: LabDefinition
  selectedQueryId: string
  onSelect: (queryId: string) => void
}) {
  return (
    <section aria-label="Benchmark suite" className="grid min-w-0 gap-2 border-y border-line py-3">
      <h3 className="font-ui text-body font-semibold text-hi">Select a query</h3>
      <nav aria-label="Lab queries" className="flex flex-wrap gap-2">
        {lab.queryIds.map((queryId, index) => (
          <button
            key={queryId}
            type="button"
            aria-pressed={selectedQueryId === queryId}
            onClick={() => onSelect(queryId)}
            className={`press min-h-11 rounded-sm border px-3 text-left font-ui text-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ${
              selectedQueryId === queryId ? 'border-retrieval bg-retrieval/10 font-semibold text-hi' : 'border-line text-mid hover:border-mid'
            }`}
          >
            Query {index + 1}
          </button>
        ))}
      </nav>
      <p className="font-ui text-sm leading-relaxed text-mid">
        Ship checks <span className="font-semibold text-hi">Every query</span> and <span className="font-semibold text-hi">Aggregate</span> requirements. Inspect all values below the workspace.
      </p>
    </section>
  )
}

/** Full-suite values stay available below the active workspace. */
export function LabBenchmark({ lab, evaluation, selectedQueryId, onSelect }: {
  lab: LabDefinition
  evaluation: LabEvaluation
  selectedQueryId: string
  onSelect: (queryId: string) => void
}) {
  return (
    <section aria-label="All query results" className="min-w-0 border-y border-line py-3">
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-display text-lg font-bold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">
          All query results
        </summary>
        <div className="grid gap-3 pt-2">
          <p className="font-ui text-body leading-relaxed text-mid">
            One setup runs every question. Select a row to inspect its results. Individual values are reference checks for aggregate goals; every-query goals must pass in each row.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-ui text-body">
              <caption className="sr-only">Results and requirements for all lab queries</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="min-w-36 py-2 pr-3">Question</th>
                  {lab.goals.map((goal, index) => (
                    <th key={index} scope="col" className="min-w-32 px-2 py-2 align-top">
                      <span className="block font-semibold text-hi">{goal.label}</span>
                      <span className="mt-1 block font-normal text-mid">{goal.scope === 'everyQuery' ? 'Every query' : 'Aggregate'}</span>
                      <span className="block font-normal text-mid">
                        {goal.op === 'gte' ? 'At least' : goal.op === 'lte' ? 'At most' : goal.op === 'eq' ? 'Exactly' : goal.op === 'includes' ? 'Includes' : 'Excludes'} {formatLabTarget(goal.metric, goal.value)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {evaluation.queries.map((query, queryIndex) => (
                  <tr key={query.queryId} className="border-b border-line align-top">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <button type="button" aria-pressed={selectedQueryId === query.queryId}
                        onClick={() => onSelect(query.queryId)}
                        className={`press min-h-11 rounded-sm border px-3 font-ui text-body font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ${selectedQueryId === query.queryId ? 'border-retrieval text-retrieval' : 'border-line text-hi hover:border-mid'}`}>
                        Query {queryIndex + 1}
                      </button>
                      <p className="mt-1 max-w-64 font-ui text-body leading-relaxed text-mid">{query.text}</p>
                    </th>
                    {query.goals.map((result, index) => (
                      <td key={index} className="px-2 py-3">
                        <span className="block font-code text-sm tabular-nums text-hi">{formatLabMetric(result.metric, result.actual)}</span>
                        <span className={`mt-1 block font-semibold ${result.passed ? 'text-evalmint' : 'text-mid'}`}>
                          {!result.available ? 'Unavailable' : result.scope === 'everyQuery' ? result.passed ? 'Pass' : 'Needs work' : result.passed ? 'Meets reference target' : 'Below reference target'}
                        </span>
                        <span className="mt-1 block text-mid">{origins[result.evidence.origin]}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="py-3 pr-3 text-hi">Ship requirements</th>
                  {evaluation.goals.map((goal, index) => (
                    <td key={index} className="px-2 py-3">
                      <strong className={goal.passed ? 'text-evalmint' : 'text-hi'}>{goal.passed ? 'Met' : 'Not met'}</strong>
                      {goal.scope === 'aggregate' && <span className="mt-1 block font-code tabular-nums text-mid">{formatLabMetric(goal.metric, goal.actual)}</span>}
                      {goal.scope === 'everyQuery' && goal.blockingQueryIds.length > 0 && (
                        <span className="mt-1 block text-mid">Check {goal.blockingQueryIds.map((id) => `Query ${lab.queryIds.indexOf(id) + 1}`).join(', ')}</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </details>
    </section>
  )
}
