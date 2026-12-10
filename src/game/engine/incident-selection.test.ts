import { describe, expect, it } from 'vitest'
import {
  applyIncidentSelection,
  incidentChoiceIndexFromKey,
  resetIncidentSelection,
  selectIncidentChoice,
} from './incident-selection'

describe('incident choice selection', () => {
  it('maps number keys to a selectable choice without applying it', () => {
    const choiceIndex = incidentChoiceIndexFromKey('2', 3)
    expect(choiceIndex).toBe(1)
    expect(selectIncidentChoice(resetIncidentSelection(), choiceIndex ?? -1, 3)).toEqual({
      selectedIndex: 1,
      committed: false,
    })
  })

  it('ignores invalid keys and out-of-range selections', () => {
    expect(incidentChoiceIndexFromKey('0', 3)).toBeNull()
    expect(incidentChoiceIndexFromKey('Enter', 3)).toBeNull()
    expect(selectIncidentChoice(resetIncidentSelection(), 3, 3)).toEqual(resetIncidentSelection())
  })

  it('applies a selected choice once and clears it for the next step', () => {
    const selected = selectIncidentChoice(resetIncidentSelection(), 1, 3)
    const firstApply = applyIncidentSelection(selected, 3)
    const duplicateApply = applyIncidentSelection(firstApply.selection, 3)

    expect(firstApply).toEqual({
      selection: { selectedIndex: null, committed: true },
      choiceIndex: 1,
    })
    expect(duplicateApply).toEqual({ selection: firstApply.selection, choiceIndex: null })
    expect(resetIncidentSelection()).toEqual({ selectedIndex: null, committed: false })
  })
})
