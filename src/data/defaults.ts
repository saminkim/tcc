import type { AppState, Assignments, PersonRoles, Role } from '../types'
import { PEOPLE, ROLES } from '../types'

export const DEFAULT_CAPABILITIES: Record<string, Role[]> = {
  'Sam Foulds': ['Preaching', 'Leading', 'Music'],
  'Su-Ann Foulds': ['Music', 'Kids', 'Meals'],
  'Sam Kim': ['Leading', 'Kids'],
  'Julia Kim': ['Kids', 'Meals'],
  'Jonjoe Edwards': ['Preaching', 'Leading', 'Kids'],
  'Rachel Edwards': ['Kids', 'Meals'],
  'Lydia Howard': ['Leading', 'Music', 'Meals'],
  'Dave Fraser': ['Preaching', 'Leading', 'Kids'],
  'Megan Fraser': ['Kids', 'Meals'],
  'Chris Murray': ['Preaching', 'Leading', 'Music', 'Kids'],
  'Emma Murray': ['Meals'],
  'Naomi Lander': ['Music', 'Kids', 'Meals'],
  'George Lander': ['Meals'],
  Fatima: ['Kids', 'Meals'],
  Ali: ['Meals'],
  'Alexi Andriopoulos': ['Preaching', 'Leading'],
}

function emptyPersonRoles(): PersonRoles {
  return Object.fromEntries(ROLES.map((r) => [r, false])) as PersonRoles
}

export function defaultPersonRoles(): Record<string, PersonRoles> {
  const map: Record<string, PersonRoles> = {}
  for (const name of PEOPLE) {
    const roles = emptyPersonRoles()
    for (const role of DEFAULT_CAPABILITIES[name] ?? []) {
      roles[role] = true
    }
    map[name] = roles
  }
  return map
}

export function defaultAssignments(): Assignments {
  return Object.fromEntries(ROLES.map((r) => [r, {}])) as Assignments
}

export function freshAppState(): AppState {
  return {
    personRoles: defaultPersonRoles(),
    availability: {},
    assignments: defaultAssignments(),
  }
}
