import type { ReactNode } from 'react'

/** Sticky within normal flow so actions stay reachable without covering content. */
export function ActionBar({ children }: { children: ReactNode }) {
  return <footer className="rq-action-bar">{children}</footer>
}
