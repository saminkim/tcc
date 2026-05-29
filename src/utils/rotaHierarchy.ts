import type { Assignments, Role } from '../types'
import {
  isRotaHierarchyRole,
  isSocRole,
  MEALS_SLOTS,
  ROTA_HIERARCHY,
} from '../types'
import { getMealsSlots, setMealsSlot } from './meals'

/** People already assigned to higher-priority rota roles on this date. */
export function getHigherPriorityAssignees(
  assignments: Assignments,
  dateKey: string,
  role: Role
): string[] {
  if (isSocRole(role) || !isRotaHierarchyRole(role)) return []

  const idx = ROTA_HIERARCHY.indexOf(role)
  const excluded: string[] = []

  for (let i = 0; i < idx; i++) {
    const higher = ROTA_HIERARCHY[i]
    if (higher === 'Meals') {
      excluded.push(...getMealsSlots(assignments.Meals, dateKey).filter(Boolean))
    } else {
      const person = assignments[higher][dateKey]
      if (person) excluded.push(person)
    }
  }

  return excluded
}

/** Remove a person from lower-priority rota roles on this date after a higher assignment. */
export function clearLowerPriorityForPerson(
  assignments: Assignments,
  dateKey: string,
  person: string,
  role: Role
): Assignments {
  if (!person || isSocRole(role) || !isRotaHierarchyRole(role)) return assignments

  const idx = ROTA_HIERARCHY.indexOf(role)
  const next: Assignments = {
    Preaching: { ...assignments.Preaching },
    Leading: { ...assignments.Leading },
    Music: { ...assignments.Music },
    Kids: { ...assignments.Kids },
    Meals: { ...assignments.Meals },
    MSoc: { ...assignments.MSoc },
    WSoc: { ...assignments.WSoc },
  }

  for (let i = idx + 1; i < ROTA_HIERARCHY.length; i++) {
    const lower = ROTA_HIERARCHY[i]
    if (lower === 'Meals') {
      let mealsMap = { ...next.Meals }
      const slots = getMealsSlots(mealsMap, dateKey)
      for (let slot = 0; slot < MEALS_SLOTS; slot++) {
        if (slots[slot] === person) {
          mealsMap = setMealsSlot(mealsMap, dateKey, slot, '')
        }
      }
      next.Meals = mealsMap
    } else if (next[lower][dateKey] === person) {
      delete next[lower][dateKey]
    }
  }

  return next
}

export function applyRotaHierarchyAfterAssign(
  assignments: Assignments,
  dateKey: string,
  person: string,
  role: Role
): Assignments {
  if (!person || isSocRole(role) || !isRotaHierarchyRole(role)) return assignments
  return clearLowerPriorityForPerson(assignments, dateKey, person, role)
}
