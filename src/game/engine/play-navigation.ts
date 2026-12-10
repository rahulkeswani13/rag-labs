import type { PlayStep } from './play-steps'
import type { Response } from './scoring'
import type { HintTier } from './hints'

export type ActivityDraft = { response: Response | null; checked: boolean; hintTier: HintTier; correct?: boolean }
export const EMPTY_ACTIVITY: ActivityDraft = { response: null, checked: false, hintTier: 0 }

/** A committed response remains reviewable, never editable or awarded again. */
export function updateActivityDraft(
  drafts: Readonly<Record<number, ActivityDraft>>,
  position: number,
  update: (previous: ActivityDraft) => ActivityDraft,
): Readonly<Record<number, ActivityDraft>> {
  const previous = drafts[position] ?? EMPTY_ACTIVITY
  if (previous.checked) return drafts
  return { ...drafts, [position]: update(previous) }
}

/** A completed prefix permits revisits and the first unfinished activity. */
export function canNavigateToActivity(completed: readonly boolean[], target: number): boolean {
  if (!Number.isInteger(target) || target < 0 || target >= completed.length) return false
  const frontier = completed.findIndex((value) => !value)
  return frontier === -1 || target <= frontier
}

export function completeActivity(completed: readonly boolean[], index: number): readonly boolean[] {
  if (!Number.isInteger(index) || index < 0 || index >= completed.length || completed[index]) return completed
  return completed.map((value, position) => position === index || value)
}

export function activityLabels(steps: readonly Pick<PlayStep, 'kind'>[]): string[] {
  let explanation = 0
  let quiz = 0
  return steps.map((step) => {
    switch (step.kind) {
      case 'explain': return `Explanation ${++explanation}`
      case 'quiz': return `Quiz ${++quiz}`
      case 'scenario': return 'Scenario'
      case 'lab': return 'Lab'
      case 'sandbox': return 'Demonstration'
      case 'paramlab': return 'Lab'
      case 'labUnavailable': return 'Unavailable lab'
    }
  })
}
