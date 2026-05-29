import type { Assignments, PersonAvailability, PersonRoles, Role } from '../types'
import {
  dateKey,
  getAllFutureSundays,
  getSundaysInMonth,
  isPersonAvailable,
} from './calendar'

function getCandidates(
  role: Role,
  key: string,
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>
): string[] {
  return Object.entries(personRoles)
    .filter(([, roles]) => roles[role])
    .filter(([name]) => isPersonAvailable(availability, name, key))
    .map(([name]) => name)
}

function countRoleAssignments(
  roleMap: Record<string, string>,
  person: string
): number {
  return Object.values(roleMap).filter((p) => p === person).length
}

/**
 * Pass 1: assign Sundays where exactly one person is available.
 * Pass 2: for Sundays with 2+ available, pick whoever has the fewest assignments so far.
 */
export function autoAssignRole(
  role: Role,
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  current: Assignments,
  months?: Date[]
): Assignments {
  const updated = { ...current, [role]: { ...current[role] } }
  const allSundays = months?.length
    ? months.flatMap((m) => getSundaysInMonth(m))
    : getAllFutureSundays()

  const pass1: { key: string; person: string }[] = []
  const pass2: { key: string; candidates: string[] }[] = []

  for (const sunday of allSundays) {
    const key = dateKey(sunday)
    const candidates = getCandidates(role, key, personRoles, availability)

    if (candidates.length === 1) {
      pass1.push({ key, person: candidates[0] })
    } else if (candidates.length >= 2) {
      pass2.push({ key, candidates })
    }
  }

  for (const { key, person } of pass1) {
    updated[role][key] = person
  }

  for (const { key, candidates } of pass2) {
    const chosen = [...candidates].sort(
      (a, b) =>
        countRoleAssignments(updated[role], a) -
        countRoleAssignments(updated[role], b)
    )[0]
    updated[role][key] = chosen
  }

  return updated
}
