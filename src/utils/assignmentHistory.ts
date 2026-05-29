import type {
  AssignmentHistoryEntry,
  Assignments,
  Role,
} from '../types'
import { isMealsRole, MEALS_SLOTS } from '../types'
import { getMealsSlots } from './meals'

export function diffRoleAssignments(
  role: Role,
  before: Assignments,
  after: Assignments
): Omit<AssignmentHistoryEntry, 'id' | 'timestamp'>[] {
  const entries: Omit<AssignmentHistoryEntry, 'id' | 'timestamp'>[] = []

  if (isMealsRole(role)) {
    const keys = new Set([
      ...Object.keys(before.Meals),
      ...Object.keys(after.Meals),
    ])
    for (const dateKey of keys) {
      const prevSlots = getMealsSlots(before.Meals, dateKey)
      const nextSlots = getMealsSlots(after.Meals, dateKey)
      for (let slot = 0; slot < MEALS_SLOTS; slot++) {
        const prev = prevSlots[slot] ?? ''
        const next = nextSlots[slot] ?? ''
        if (prev === next) continue
        if (prev) {
          entries.push({
            person: prev,
            role,
            dateKey,
            slot,
            action: 'removed',
          })
        }
        if (next) {
          entries.push({
            person: next,
            role,
            dateKey,
            slot,
            action: 'assigned',
          })
        }
      }
    }
    return entries
  }

  const prevMap = before[role] as Record<string, string>
  const nextMap = after[role] as Record<string, string>
  const keys = new Set([...Object.keys(prevMap), ...Object.keys(nextMap)])

  for (const dateKey of keys) {
    const prev = prevMap[dateKey] ?? ''
    const next = nextMap[dateKey] ?? ''
    if (prev === next) continue
    if (prev) {
      entries.push({ person: prev, role, dateKey, action: 'removed' })
    }
    if (next) {
      entries.push({ person: next, role, dateKey, action: 'assigned' })
    }
  }

  return entries
}
