import { describe, expect, it } from 'vitest'
import { activityLabels, canNavigateToActivity, completeActivity, updateActivityDraft } from './play-navigation'

describe('level activity navigation', () => {
  it('only opens the completed prefix and its next activity', () => {
    const completed = [true, true, false, false, false, false]
    expect(canNavigateToActivity(completed, 0)).toBe(true)
    expect(canNavigateToActivity(completed, 2)).toBe(true)
    expect(canNavigateToActivity(completed, 3)).toBe(false)
    expect(canNavigateToActivity(completed, -1)).toBe(false)
    expect(canNavigateToActivity(completed, 6)).toBe(false)
    expect(canNavigateToActivity(completed, 1.5)).toBe(false)
  })

  it('does not let a later completion bypass a required earlier activity', () => {
    expect(canNavigateToActivity([true, false, true, false], 3)).toBe(false)
    expect(canNavigateToActivity([true, true, true], 2)).toBe(true)
    expect(canNavigateToActivity([], 0)).toBe(false)
  })

  it('preserves earned completion when revisiting or completing twice', () => {
    const previous = [true, false, false]
    expect(completeActivity(previous, 1)).toEqual([true, true, false])
    expect(previous).toEqual([true, false, false])
    expect(completeActivity(previous, 0)).toBe(previous)
    expect(completeActivity(previous, 7)).toBe(previous)
  })

  it('names actual explanation panels and quizzes without assuming a fixed count', () => {
    expect(activityLabels([
      { kind: 'explain' }, { kind: 'explain' }, { kind: 'lab' },
      { kind: 'scenario' }, { kind: 'quiz' }, { kind: 'quiz' },
    ])).toEqual(['Explanation 1', 'Explanation 2', 'Lab', 'Scenario', 'Quiz 1', 'Quiz 2'])
    expect(activityLabels([{ kind: 'lab' }, { kind: 'quiz' }])).toEqual(['Lab', 'Quiz 1'])
  })

  it('keeps drafts independent and submitted answers immutable on revisits', () => {
    const first = updateActivityDraft({}, 2, (draft) => ({ ...draft, response: 'partly written' }))
    const second = updateActivityDraft(first, 3, (draft) => ({ ...draft, response: 1 }))
    expect(second[2].response).toBe('partly written')
    expect(second[3].checked).toBe(false)
    const submitted = updateActivityDraft(second, 3, (draft) => ({ ...draft, checked: true, correct: false }))
    expect(updateActivityDraft(submitted, 3, (draft) => ({ ...draft, response: 0, correct: true }))).toBe(submitted)
    expect(submitted[3].response).toBe(1)
    expect(submitted[3].correct).toBe(false)
    expect(first[3]).toBeUndefined()
  })
})
