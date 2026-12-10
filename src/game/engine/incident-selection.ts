export interface IncidentSelectionState {
  selectedIndex: number | null
  committed: boolean
}

export interface IncidentSelectionResult {
  selection: IncidentSelectionState
  choiceIndex: number | null
}

export function resetIncidentSelection(): IncidentSelectionState {
  return { selectedIndex: null, committed: false }
}

export function incidentChoiceIndexFromKey(key: string, choiceCount: number): number | null {
  if (!/^[1-9]$/.test(key)) return null
  const index = Number(key) - 1
  return index < choiceCount ? index : null
}

export function selectIncidentChoice(
  selection: IncidentSelectionState,
  choiceIndex: number,
  choiceCount: number,
): IncidentSelectionState {
  if (selection.committed || !Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= choiceCount) {
    return selection
  }
  return { selectedIndex: choiceIndex, committed: false }
}

export function applyIncidentSelection(
  selection: IncidentSelectionState,
  choiceCount: number,
): IncidentSelectionResult {
  const choiceIndex = selection.selectedIndex
  if (selection.committed || choiceIndex === null || choiceIndex < 0 || choiceIndex >= choiceCount) {
    return { selection, choiceIndex: null }
  }
  return {
    selection: { selectedIndex: null, committed: true },
    choiceIndex,
  }
}
