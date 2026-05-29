import type { AppState, Assignments, PersonRoles, Role } from '../types'
import { PEOPLE, ROLES } from '../types'

export const DEFAULT_CAPABILITIES: Record<string, Role[]> = {
  'Sam Foulds': ['Preaching', 'Leading', 'Music', 'MSoc'],
  'Su-Ann Foulds': ['WSoc', 'Music', 'Kids', 'Meals'],
  'Sam Kim': ['Leading', 'Kids', 'MSoc'],
  'Julia Kim': ['Kids', 'Meals', 'WSoc'],
  'Jonjoe Edwards': ['Preaching', 'MSoc', 'Leading', 'Kids'],
  'Rachel Edwards': ['Kids', 'WSoc', 'Meals'],
  'Lydia Howard': ['Leading', 'WSoc', 'Music', 'Meals'],
  'Dave Fraser': ['Preaching', 'MSoc', 'Leading', 'Kids'],
  'Megan Fraser': ['WSoc', 'Kids', 'Meals'],
  'Chris Murray': ['Preaching', 'Leading', 'Music', 'Kids', 'MSoc'],
  'Emma Murray': ['Meals', 'WSoc'],
  'Naomi Lander': ['Music', 'Kids', 'Meals', 'WSoc'],
  'George Lander': ['Meals', 'MSoc'],
  Fatima: ['Kids', 'WSoc', 'Meals'],
  Ali: ['Meals', 'MSoc'],
  'Alexi Andriopoulos': ['Preaching', 'Leading', 'MSoc'],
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
  return {
    Preaching: {},
    Leading: {},
    Music: {},
    Kids: {},
    Meals: {},
    MSoc: {},
    WSoc: {},
  }
}

export function freshAppState(): AppState {
  return {
    personRoles: defaultPersonRoles(),
    availability: {},
    assignments: defaultAssignments(),
    assignmentHistory: [],
    customEvents: [],
  }
}
