import type { Assignments, PersonAvailability, PersonRoles, Role } from '../types'
import { isSocRole, MEALS_SLOTS } from '../types'
import {
  dateKey,
  getAllFutureSchedulableDays,
  getDaysInMonthOnly,
  getSchedulableDaysInMonth,
  isPersonAvailable,
  monthId,
} from './calendar'
import { getMealsSlots, setMealsSlot } from './meals'
import {
  applyRotaHierarchyAfterAssign,
  getHigherPriorityAssignees,
} from './rotaHierarchy'

function getCandidates(
  role: Role,
  key: string,
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  assignments: Assignments,
  exclude: string[] = []
): string[] {
  const hierarchyExclude = getHigherPriorityAssignees(assignments, key, role)
  const allExclude = [...new Set([...exclude, ...hierarchyExclude])]

  return Object.entries(personRoles)
    .filter(([, roles]) => roles[role])
    .filter(([name]) => !allExclude.includes(name))
    .filter(([name]) => isPersonAvailable(availability, name, key))
    .map(([name]) => name)
}

function countRoleAssignments(
  roleMap: Record<string, string>,
  person: string
): number {
  return Object.values(roleMap).filter((p) => p === person).length
}

function countMealsAssignments(
  roleMap: Record<string, string[]>,
  person: string
): number {
  let count = 0
  for (const slots of Object.values(roleMap)) {
    for (const name of slots) {
      if (name === person) count++
    }
  }
  return count
}

function pickFewestAssigned(
  candidates: string[],
  role: Role,
  updated: Assignments
): string {
  if (role === 'Meals') {
    return [...candidates].sort(
      (a, b) =>
        countMealsAssignments(updated.Meals, a) -
        countMealsAssignments(updated.Meals, b)
    )[0]
  }
  const roleMap = updated[role] as Record<string, string>
  return [...candidates].sort(
    (a, b) => countRoleAssignments(roleMap, a) - countRoleAssignments(roleMap, b)
  )[0]
}

function mergeHierarchy(
  target: Assignments,
  hierarchyResult: Assignments
): void {
  target.Preaching = hierarchyResult.Preaching
  target.Leading = hierarchyResult.Leading
  target.Music = hierarchyResult.Music
  target.Kids = hierarchyResult.Kids
  target.Meals = hierarchyResult.Meals
}

function assignSingleRole(
  role: Exclude<Role, 'Meals' | 'MSoc'>,
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  updated: Assignments,
  days: Date[]
): void {
  const pass1: { key: string; person: string }[] = []
  const pass2: { key: string; candidates: string[] }[] = []

  for (const day of days) {
    const key = dateKey(day)
    const candidates = getCandidates(
      role,
      key,
      personRoles,
      availability,
      updated
    )

    if (candidates.length === 1) {
      pass1.push({ key, person: candidates[0] })
    } else if (candidates.length >= 2) {
      pass2.push({ key, candidates })
    }
  }

  const roleMap = { ...updated[role] }

  for (const { key, person } of pass1) {
    roleMap[key] = person
    updated[role] = roleMap
    mergeHierarchy(
      updated,
      applyRotaHierarchyAfterAssign(updated, key, person, role)
    )
  }

  for (const { key, candidates } of pass2) {
    const person = pickFewestAssigned(candidates, role, {
      ...updated,
      [role]: roleMap,
    })
    roleMap[key] = person
    updated[role] = roleMap
    mergeHierarchy(
      updated,
      applyRotaHierarchyAfterAssign(updated, key, person, role)
    )
  }

  updated[role] = roleMap
}

function assignMSocRole(
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  updated: Assignments,
  months: Date[]
): void {
  const roleMap = { ...updated.MSoc }

  for (const month of months) {
    const prefix = monthId(month)
    for (const key of Object.keys(roleMap)) {
      if (key.startsWith(prefix)) delete roleMap[key]
    }

    const days = getDaysInMonthOnly(month)
    let bestDay: Date | null = null
    let bestCount = -1

    for (const day of days) {
      const key = dateKey(day)
      const count = getCandidates(
        'MSoc',
        key,
        personRoles,
        availability,
        updated
      ).length
      if (count > bestCount) {
        bestCount = count
        bestDay = day
      } else if (count === bestCount && count > 0 && bestDay && day < bestDay) {
        bestDay = day
      }
    }

    if (!bestDay || bestCount <= 0) continue

    const key = dateKey(bestDay)
    const candidates = getCandidates(
      'MSoc',
      key,
      personRoles,
      availability,
      updated
    )
    roleMap[key] = pickFewestAssigned(candidates, 'MSoc', {
      ...updated,
      MSoc: roleMap,
    })
  }

  updated.MSoc = roleMap
}

function assignWSocRole(
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  updated: Assignments,
  days: Date[]
): void {
  assignSingleRole('WSoc', personRoles, availability, updated, days)
}

function assignMealsRole(
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  updated: Assignments,
  days: Date[]
): void {
  let mealsMap = { ...updated.Meals }

  for (const day of days) {
    const key = dateKey(day)
    const assignedOnDay: string[] = []

    for (let slot = 0; slot < MEALS_SLOTS; slot++) {
      const existing = getMealsSlots(mealsMap, key)[slot]
      if (existing) {
        assignedOnDay.push(existing)
        continue
      }

      const candidates = getCandidates(
        'Meals',
        key,
        personRoles,
        availability,
        { ...updated, Meals: mealsMap },
        assignedOnDay
      )

      if (candidates.length === 0) continue

      const chosen =
        candidates.length === 1
          ? candidates[0]
          : pickFewestAssigned(candidates, 'Meals', {
              ...updated,
              Meals: mealsMap,
            })

      mealsMap = setMealsSlot(mealsMap, key, slot, chosen)
      assignedOnDay.push(chosen)
    }
  }

  updated.Meals = mealsMap
}

export function autoAssignRole(
  role: Role,
  personRoles: Record<string, PersonRoles>,
  availability: Record<string, PersonAvailability>,
  current: Assignments,
  months?: Date[]
): Assignments {
  const updated: Assignments = {
    Preaching: { ...current.Preaching },
    Leading: { ...current.Leading },
    Music: { ...current.Music },
    Kids: { ...current.Kids },
    Meals: { ...current.Meals },
    MSoc: { ...current.MSoc },
    WSoc: { ...current.WSoc },
  }

  if (role === 'MSoc') {
    const scope = months?.length
      ? months
      : getAllFutureSchedulableDays(24, 'MSoc').reduce<Date[]>((acc, day) => {
          const m = new Date(day.getFullYear(), day.getMonth(), 1)
          if (!acc.some((x) => monthId(x) === monthId(m))) acc.push(m)
          return acc
        }, [])
    assignMSocRole(personRoles, availability, updated, scope)
    return updated
  }

  const allDays = months?.length
    ? months.flatMap((m) => getSchedulableDaysInMonth(m, role))
    : getAllFutureSchedulableDays(24, role)

  if (role === 'Meals') {
    assignMealsRole(personRoles, availability, updated, allDays)
  } else if (role === 'WSoc') {
    assignWSocRole(personRoles, availability, updated, allDays)
  } else if (!isSocRole(role)) {
    assignSingleRole(role, personRoles, availability, updated, allDays)
  }

  return updated
}
