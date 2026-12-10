import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'

type Vec3 = [number, number, number]

export interface GlobePoint {
  id: string
  worldId: string
  kind: 'panel' | 'glossary'
  label: string
  xyz: Vec3
}

export interface GlobeWorldCentroid {
  worldId: string
  xyz: Vec3
}

interface GlobeRenderPoint extends GlobePoint {
  color: string
}

interface ProjectedPoint {
  x: number
  y: number
  depth: number
}

/** A draggable projection of the course's lesson and glossary embeddings. */
export function VectorGlobe({
  points,
  worldCentroids,
  labels,
  colors,
  weights,
  ids,
  unavailableWorldIds = [],
  unavailableReason = 'This world is not available yet.',
  selectedWorldId,
  onWorldFocus,
  size = 380,
}: {
  /** Embedded lesson panels and glossary entries projected to the unit sphere. */
  points: GlobePoint[]
  /** One embedded-space centre per world, in world order. */
  worldCentroids: GlobeWorldCentroid[]
  /** Display labels in world order. */
  labels: string[]
  /** Parallel array of CSS colors, e.g. `var(--rq-retrieval)`. */
  colors?: string[]
  /** Parallel array of mastery weights 0..1. */
  weights?: number[]
  /** Parallel array of world ids in the same order. */
  ids?: string[]
  /** Destinations temporarily closed by the explicit worldGate flag. */
  unavailableWorldIds?: string[]
  /** Plain reason shown when a world destination is closed. */
  unavailableReason?: string
  /** World currently selected in the accessible concept index. */
  selectedWorldId?: string
  /** Updates the readable world label when a world marker receives focus. */
  onWorldFocus?: (worldId: string) => void
  /** Maximum rendered width in CSS pixels. */
  size?: number
}) {
  const [angle, setAngle] = useState(0.6)
  const [grabbing, setGrabbing] = useState(false)
  const [markerFocused, setMarkerFocused] = useState(false)
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  )
  const dragRef = useRef<{ lastX: number; vel: number } | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!media) return
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // rAF rotates the projected data when motion is allowed; drag remains direct manipulation.
  useEffect(() => {
    let velocity = 0.003
    const tick = () => {
      if (dragRef.current === null) {
        velocity += (0.003 - velocity) * 0.02
        setAngle((value) => value + velocity)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    if (!reduced && !markerFocused) rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [markerFocused, reduced])

  const radius = 150
  const center = 190
  const worldIndex = useMemo(() => new Map((ids ?? []).map((id, index) => [id, index])), [ids])
  const renderPoints = useMemo<GlobeRenderPoint[]>(
    () => points.map((point) => {
      const index = worldIndex.get(point.worldId) ?? 0
      return { ...point, color: colors?.[index] ?? 'var(--rq-retrieval)' }
    }),
    [points, colors, worldIndex],
  )

  const rings = useMemo(() => sphereRings(angle, radius, center), [angle])
  const projectedPoints = renderPoints
    .map((point) => ({ point, projected: project(point.xyz, angle) }))
    .sort((left, right) => left.projected.depth - right.projected.depth)
  const rearPoints = projectedPoints.filter(({ projected }) => projected.depth < 0)
  const frontPoints = projectedPoints.filter(({ projected }) => projected.depth >= 0)
  const projectedWorlds = worldCentroids
    .map((centroid) => {
      const index = worldIndex.get(centroid.worldId) ?? 0
      return { centroid, index, projected: project(centroid.xyz, angle) }
    })
    .sort((left, right) => left.projected.depth - right.projected.depth)

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if ((event.target as Element).closest('a')) return
    dragRef.current = { lastX: event.clientX, vel: 0 }
    setGrabbing(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const deltaX = event.clientX - drag.lastX
    drag.lastX = event.clientX
    if (deltaX !== 0) {
      drag.vel = deltaX * 0.006
      setAngle((value) => value + drag.vel)
    }
  }

  const onPointerUp = () => {
    const drag = dragRef.current
    dragRef.current = null
    setGrabbing(false)
    if (!reduced && drag && Math.abs(drag.vel) > 0.002) {
      let frames = 0
      const decay = () => {
        setAngle((value) => value + drag.vel * Math.pow(0.94, frames))
        if (++frames < 60) requestAnimationFrame(decay)
      }
      requestAnimationFrame(decay)
    }
  }

  return (
    <svg
      viewBox="0 0 380 380"
      width="100%"
      height="auto"
      role="group"
      aria-label={`Spatial view of ${points.length} lesson and glossary embeddings. Drag to rotate. Use the world index to reach every world without rotating.`}
      style={{ width: '100%', height: 'auto', maxWidth: size, touchAction: 'pan-y pinch-zoom', cursor: grabbing ? 'grabbing' : 'grab' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragRef.current = null
        setGrabbing(false)
      }}
    >
      <defs>
        <clipPath id="vector-globe-clip">
          <circle cx={center} cy={center} r={radius} />
        </clipPath>
        <radialGradient id="vector-globe-surface" cx="31%" cy="25%" r="82%">
          <stop offset="0%" stopColor="var(--rq-raised)" stopOpacity="0.76" />
          <stop offset="58%" stopColor="var(--rq-base)" stopOpacity="0.91" />
          <stop offset="100%" stopColor="var(--rq-base)" stopOpacity="0.98" />
        </radialGradient>
        <radialGradient id="vector-globe-light" cx="27%" cy="20%" r="58%">
          <stop offset="0%" stopColor="var(--rq-retrieval)" stopOpacity="0.13" />
          <stop offset="100%" stopColor="var(--rq-retrieval)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g clipPath="url(#vector-globe-clip)">
        <circle cx={center} cy={center} r={radius} fill="var(--rq-base)" />
        <g aria-hidden="true">
          {rearPoints.map(({ point, projected }) => (
            <circle
              key={point.id}
              cx={center + projected.x * radius}
              cy={center + projected.y * radius}
              r={point.kind === 'panel' ? 1.8 : 2.3}
              fill={point.color}
              opacity="0.23"
            />
          ))}
        </g>
        <circle cx={center} cy={center} r={radius} fill="url(#vector-globe-surface)" />
        <circle cx={center} cy={center} r={radius} fill="url(#vector-globe-light)" />

        <g fill="none" stroke="var(--rq-text-hi)" strokeWidth="0.65" vectorEffect="non-scaling-stroke">
          {rings.back.map((path, index) => <path key={`back-ring-${index}`} d={path} opacity="0.06" strokeDasharray="2 4" />)}
          {rings.front.map((path, index) => <path key={`front-ring-${index}`} d={path} opacity="0.14" />)}
        </g>

        <path
          d={`M${center - 82} ${center - 96} C${center - 126} ${center - 40}, ${center - 112} ${center + 50}, ${center - 70} ${center + 100}`}
          fill="none"
          stroke="var(--rq-text-hi)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          opacity="0.09"
        />

        <g aria-hidden="true">
          {frontPoints.map(({ point, projected }) => (
            <circle
              key={point.id}
              cx={center + projected.x * radius}
              cy={center + projected.y * radius}
              r={point.kind === 'panel' ? 1.8 : 2.3}
              fill={point.color}
              opacity="0.9"
            />
          ))}
        </g>
      </g>

      <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--rq-line)" strokeWidth="1.2" />
      <path
        d={`M${center - 92} ${center - 112} C${center - 56} ${center - 145}, ${center + 16} ${center - 150}, ${center + 74} ${center - 123}`}
        fill="none"
        stroke="var(--rq-text-hi)"
        strokeWidth="1.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.19"
      />

      {projectedWorlds.map(({ centroid, index, projected }) => {
        const label = labels[index] ?? centroid.worldId
        const color = colors?.[index] ?? 'var(--rq-retrieval)'
        const weight = Math.max(0, Math.min(1, weights?.[index] ?? 0))
        const selected = selectedWorldId === centroid.worldId
        const unavailable = unavailableWorldIds.includes(centroid.worldId)
        const front = projected.depth >= 0
        const x = center + projected.x * radius
        const y = center + projected.y * radius

        return (
          <Link
            key={centroid.worldId}
            to={`/world/${centroid.worldId}`}
            aria-label={`Open world: ${label}${unavailable ? `. Locked. ${unavailableReason}` : ''}`}
            aria-disabled={unavailable || undefined}
            onClick={(event) => {
              if (unavailable) event.preventDefault()
            }}
            onFocus={() => {
              setMarkerFocused(true)
              onWorldFocus?.(centroid.worldId)
            }}
            onBlur={() => setMarkerFocused(false)}
            onPointerEnter={() => onWorldFocus?.(centroid.worldId)}
          >
            <circle cx={x} cy={y} r={28} fill="transparent" pointerEvents="all" />
            {selected && (
              <circle cx={x} cy={y} r={10} fill="none" stroke={color} strokeWidth="1.5" opacity={front ? 0.95 : 0.42} />
            )}
            {weight > 0 && <circle cx={x} cy={y} r={5.8 + weight * 1.5} fill={color} opacity={front ? 0.23 : 0.1} />}
            <circle
              cx={x}
              cy={y}
              r={selected ? 4.8 : 3.8}
              fill={color}
              stroke="var(--rq-base)"
              strokeWidth="1.2"
              opacity={front ? 0.98 : 0.42}
            />
          </Link>
        )
      })}
    </svg>
  )
}

function project(point: Vec3, angle: number): ProjectedPoint {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const x = point[0] * cosine - point[2] * sine
  const z = point[0] * sine + point[2] * cosine
  return { x, y: -point[1], depth: z }
}

function sphereRings(angle: number, radius: number, center: number): { front: string[]; back: string[] } {
  const front: string[] = []
  const back: string[] = []
  const segments = 72
  for (const latitude of [-58, -30, 0, 30, 58]) {
    const phi = (latitude * Math.PI) / 180
    let frontPath = ''
    let backPath = ''
    let previousFront: boolean | null = null
    for (let index = 0; index <= segments; index++) {
      const theta = (index / segments) * Math.PI * 2
      const point: Vec3 = [Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]
      const projected = project(point, angle)
      const isFront = projected.depth >= 0
      const coordinate = `${center + projected.x * radius} ${center + projected.y * radius}`
      if (isFront !== previousFront) {
        if (isFront) frontPath += `M${coordinate} `
        else backPath += `M${coordinate} `
      } else if (isFront) {
        frontPath += `L${coordinate} `
      } else {
        backPath += `L${coordinate} `
      }
      previousFront = isFront
    }
    if (frontPath) front.push(frontPath.trim())
    if (backPath) back.push(backPath.trim())
  }
  return { front, back }
}
