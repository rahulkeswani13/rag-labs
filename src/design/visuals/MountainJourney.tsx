import { Link } from 'react-router-dom'
import { WorldEmblem } from './WorldEmblem'

export interface MountainCamp {
  id: string
  order: number
  title: string
  hue: string
  preview: string
  cleared: number
  current: boolean
  locked: boolean
  lockReason: string
  href: string
}

const ROW_HEIGHT = 144

function routePath(count: number, width: number): string {
  const centers = Array.from({ length: count }, (_, index) => ROW_HEIGHT * index + ROW_HEIGHT / 2)
  if (centers.length === 0) return ''
  return centers.slice(1).reduce((path, endY, index) => {
    const startY = centers[index]!
    const centerX = width / 2
    const bend = index % 2 === 0 ? width * 0.69 : width * 0.31
    return `${path} Q ${bend} ${(startY + endY) / 2} ${centerX} ${endY}`
  }, `M ${width / 2} ${centers[0]}`)
}

function MountainTerrain({ height }: { height: number }) {
  const scaleY = height / 1728

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full"
      style={{ height }}
      viewBox={`0 0 1000 ${height}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="journey-ridge-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--rq-retrieval)" stopOpacity="0.11" />
          <stop offset="48%" stopColor="var(--rq-generation)" stopOpacity="0.035" />
          <stop offset="100%" stopColor="var(--rq-base)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={`M0 0H1000V${height}H0Z`}
        fill="url(#journey-ridge-light)"
        opacity="0.55"
      />
      {/* Layered ridges and nested contours make the curriculum feel like one ascent. */}
      <path
        d={`M0 ${scaleY * 452} L96 ${scaleY * 398} L193 ${scaleY * 374} L287 ${scaleY * 321} L375 ${scaleY * 286} L467 ${scaleY * 205} L557 ${scaleY * 78} L630 ${scaleY * 158} L690 ${scaleY * 244} L764 ${scaleY * 278} L866 ${scaleY * 344} L1000 ${scaleY * 298} V${scaleY * 596} H0Z`}
        fill="var(--rq-agentic)"
        opacity="0.04"
      />
      <path
        d={`M0 ${scaleY * 485} L118 ${scaleY * 436} L232 ${scaleY * 412} L331 ${scaleY * 348} L427 ${scaleY * 328} L518 ${scaleY * 254} L595 ${scaleY * 173} L657 ${scaleY * 235} L720 ${scaleY * 323} L814 ${scaleY * 353} L922 ${scaleY * 413} L1000 ${scaleY * 390} V${scaleY * 630} H0Z`}
        fill="var(--rq-retrieval)"
        opacity="0.045"
      />
      <path
        d={`M0 ${scaleY * 506} L162 ${scaleY * 470} L274 ${scaleY * 448} L366 ${scaleY * 394} L454 ${scaleY * 386} L542 ${scaleY * 316} L610 ${scaleY * 262} L670 ${scaleY * 317} L743 ${scaleY * 397} L831 ${scaleY * 425} L931 ${scaleY * 477} L1000 ${scaleY * 455} V${scaleY * 666} H0Z`}
        fill="var(--rq-generation)"
        opacity="0.035"
      />
      <path
        d={`M0 ${scaleY * 1020} L124 ${scaleY * 954} L220 ${scaleY * 927} L331 ${scaleY * 854} L408 ${scaleY * 829} L486 ${scaleY * 727} L550 ${scaleY * 660} L619 ${scaleY * 743} L683 ${scaleY * 835} L778 ${scaleY * 858} L884 ${scaleY * 932} L1000 ${scaleY * 902} V${scaleY * 1150} H0Z`}
        fill="var(--rq-agentic)"
        opacity="0.022"
      />
      <path
        d={`M0 ${scaleY * 1534} L146 ${scaleY * 1483} L249 ${scaleY * 1430} L347 ${scaleY * 1376} L435 ${scaleY * 1350} L510 ${scaleY * 1254} L574 ${scaleY * 1197} L639 ${scaleY * 1274} L703 ${scaleY * 1366} L796 ${scaleY * 1394} L894 ${scaleY * 1469} L1000 ${scaleY * 1441} V${height} H0Z`}
        fill="var(--rq-retrieval)"
        opacity="0.018"
      />

      <g fill="none" stroke="var(--rq-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.85">
        <path d={`M169 ${scaleY * 415} C247 ${scaleY * 375} 321 ${scaleY * 343} 384 ${scaleY * 287} C451 ${scaleY * 229} 506 ${scaleY * 146} 557 ${scaleY * 124} C608 ${scaleY * 144} 649 ${scaleY * 222} 699 ${scaleY * 277} C755 ${scaleY * 339} 824 ${scaleY * 345} 905 ${scaleY * 385}`} />
        <path d={`M253 ${scaleY * 391} C319 ${scaleY * 354} 389 ${scaleY * 318} 442 ${scaleY * 263} C491 ${scaleY * 213} 529 ${scaleY * 160} 562 ${scaleY * 151} C598 ${scaleY * 168} 626 ${scaleY * 229} 667 ${scaleY * 282} C710 ${scaleY * 334} 759 ${scaleY * 347} 816 ${scaleY * 363}`} />
        <path d={`M340 ${scaleY * 359} C394 ${scaleY * 326} 442 ${scaleY * 293} 477 ${scaleY * 249} C512 ${scaleY * 207} 540 ${scaleY * 176} 566 ${scaleY * 172} C591 ${scaleY * 190} 609 ${scaleY * 238} 637 ${scaleY * 282} C665 ${scaleY * 318} 704 ${scaleY * 334} 747 ${scaleY * 344}`} />
        <path d={`M437 ${scaleY * 322} C475 ${scaleY * 291} 500 ${scaleY * 263} 522 ${scaleY * 231} C539 ${scaleY * 205} 554 ${scaleY * 195} 568 ${scaleY * 193} C582 ${scaleY * 210} 594 ${scaleY * 240} 611 ${scaleY * 269} C628 ${scaleY * 295} 650 ${scaleY * 307} 676 ${scaleY * 316}`} />
        <path d={`M76 ${scaleY * 1038} C184 ${scaleY * 1010} 276 ${scaleY * 971} 352 ${scaleY * 917} C415 ${scaleY * 871} 472 ${scaleY * 792} 518 ${scaleY * 766} C567 ${scaleY * 784} 604 ${scaleY * 855} 651 ${scaleY * 908} C710 ${scaleY * 970} 790 ${scaleY * 976} 900 ${scaleY * 1006}`} />
        <path d={`M237 ${scaleY * 1548} C331 ${scaleY * 1516} 410 ${scaleY * 1477} 479 ${scaleY * 1425} C523 ${scaleY * 1390} 553 ${scaleY * 1330} 578 ${scaleY * 1302} C613 ${scaleY * 1320} 638 ${scaleY * 1378} 678 ${scaleY * 1421} C727 ${scaleY * 1470} 797 ${scaleY * 1487} 879 ${scaleY * 1512}`} />
      </g>

    </svg>
  )
}

function TrailRoute({ count, height }: { count: number; height: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-2 top-0 w-[4.5rem] sm:left-4 sm:w-20"
      style={{ height }}
      viewBox={`0 0 72 ${height}`}
      preserveAspectRatio="none"
    >
      <path
        d={routePath(count, 72)}
        fill="none"
        stroke="var(--rq-text-hi)"
        strokeWidth="1.25"
        strokeDasharray="2 7"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.32"
      />
    </svg>
  )
}

export function MountainJourney({ camps }: { camps: MountainCamp[] }) {
  const sceneHeight = camps.length * ROW_HEIGHT

  return (
    <section aria-labelledby="world-path-title" className="mx-auto mt-9 w-full max-w-4xl">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
        <div>
          <h2 id="world-path-title" className="font-display text-2xl font-bold tracking-tight text-hi sm:text-3xl">
            Learning path
          </h2>
          <p className="mt-1 max-w-2xl font-ui text-sm leading-relaxed text-mid sm:text-body">
            {camps.some((camp) => camp.locked)
              ? 'Clear at least one level in each of the first three worlds to open the remaining worlds.'
              : 'Follow the worlds in order or choose any topic to explore.'}
          </p>
        </div>
        <span className="font-code text-xs tabular-nums text-mid">{camps.length} worlds</span>
      </div>

      <div className="relative isolate overflow-hidden rounded-xl border border-line/80">
        <MountainTerrain height={sceneHeight} />
        <TrailRoute count={camps.length} height={sceneHeight} />
        <ol className="relative grid grid-cols-[4.5rem_minmax(0,1fr)] px-2 sm:grid-cols-[5rem_minmax(0,1fr)] sm:px-4">
          {camps.map((camp) => {
            const complete = camp.cleared === 5
            const status = camp.locked
              ? 'Locked'
              : camp.current && !complete
              ? 'Recommended world'
              : complete
                ? 'World complete'
                : 'World ' + String(camp.order).padStart(2, '0')

            return (
              <li key={camp.id} className="relative col-span-2 grid h-36 grid-cols-subgrid border-b border-line/50 last:border-b-0">
                <div className="relative flex items-center justify-center" aria-hidden="true">
                  <span
                    className="relative z-10 grid h-11 w-11 place-items-center rounded-full border bg-base/90"
                    style={{
                      color: camp.hue,
                      borderColor: camp.current || complete ? camp.hue : 'var(--rq-line)',
                    }}
                  >
                    <WorldEmblem worldId={camp.id} className="h-5 w-5" />
                    {complete && <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-evalmint text-on-accent">
                      <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none">
                        <path d="m3 8.25 3.1 3.1L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>}
                  </span>
                </div>
                <Link
                  to={camp.href}
                  aria-label={`Open World ${camp.order}: ${camp.title}. ${camp.cleared} of 5 levels cleared. ${camp.locked ? `Locked. ${camp.lockReason}` : camp.preview}`}
                  aria-current={camp.current ? 'step' : undefined}
                  aria-disabled={camp.locked || undefined}
                  onClick={(event) => {
                    if (camp.locked) event.preventDefault()
                  }}
                  className={`press group relative my-1 flex min-h-28 flex-col justify-center gap-1.5 overflow-hidden rounded-lg px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval sm:px-4 ${camp.locked ? 'cursor-not-allowed bg-base/60' : camp.current ? 'bg-raised/80' : 'hover:bg-raised/55'}`}
                >
                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-code text-xs tabular-nums text-mid">World {String(camp.order).padStart(2, '0')}</span>
                    {camp.locked && <span className="font-code text-xs font-semibold text-mid">Locked</span>}
                    {camp.current && !complete && <span className="font-code text-xs font-semibold text-retrieval">Recommended</span>}
                    {complete && <span className="font-code text-xs font-semibold text-evalmint">Complete</span>}
                  </span>
                  <span className="line-clamp-2 font-display text-lg font-bold leading-tight text-hi sm:text-xl">{camp.title}</span>
                  <span className="line-clamp-2 max-w-2xl font-ui text-sm leading-snug text-mid sm:text-body">{camp.locked ? camp.lockReason : camp.preview}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <span className="h-1 w-20 shrink-0 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full bg-retrieval" style={{ width: `${(camp.cleared / 5) * 100}%` }} />
                    </span>
                    <span className="font-code text-xs tabular-nums text-mid">{camp.cleared} of 5 levels cleared</span>
                  </span>
                  <span className="sr-only">{status}</span>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
