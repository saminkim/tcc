import type { AppState, Assignments } from '../types'
import { ROLES } from '../types'
import {
  defaultAssignments,
  defaultPersonRoles,
  freshAppState,
} from '../data/defaults'

export { freshAppState }

function mergeAssignments(parsed: Partial<Assignments> | undefined): Assignments {
  const assignments = defaultAssignments()
  if (!parsed) return assignments
  for (const role of ROLES) {
    assignments[role] = { ...assignments[role], ...parsed[role] }
  }
  return assignments
}

export function isEmptyCloudData(data: unknown): boolean {
  if (!data || typeof data !== 'object') return true
  const d = data as Partial<AppState>
  return !d.personRoles || Object.keys(d.personRoles).length === 0
}

export function normalizeAppState(raw: unknown): AppState {
  const parsed = (raw ?? {}) as Partial<AppState>
  const hasRoles =
    parsed.personRoles && Object.keys(parsed.personRoles).length > 0

  return {
    personRoles: hasRoles
      ? { ...defaultPersonRoles(), ...parsed.personRoles }
      : defaultPersonRoles(),
    availability: parsed.availability ?? {},
    assignments: mergeAssignments(parsed.assignments),
  }
}
