import { MEALS_SLOTS } from '../types'
import type { MealsRoleAssignments } from '../types'

export function emptyMealsSlots(): string[] {
  return Array.from({ length: MEALS_SLOTS }, () => '')
}

export function getMealsSlots(
  roleMap: MealsRoleAssignments,
  dateKey: string
): string[] {
  const stored = roleMap[dateKey]
  if (!stored) return emptyMealsSlots()
  const slots = emptyMealsSlots()
  for (let i = 0; i < MEALS_SLOTS; i++) {
    slots[i] = stored[i] ?? ''
  }
  return slots
}

export function setMealsSlot(
  roleMap: MealsRoleAssignments,
  dateKey: string,
  slot: number,
  person: string
): MealsRoleAssignments {
  const next = { ...roleMap }
  const slots = getMealsSlots(next, dateKey)
  slots[slot] = person
  if (slots.every((s) => !s)) {
    delete next[dateKey]
  } else {
    next[dateKey] = slots
  }
  return next
}

export function countFilledMealsSlots(slots: string[]): number {
  return slots.filter(Boolean).length
}

export function isMealsFullyAssigned(slots: string[]): boolean {
  return countFilledMealsSlots(slots) >= MEALS_SLOTS
}

export function normalizeMealsValue(value: unknown): string[] {
  if (Array.isArray(value)) {
    const slots = emptyMealsSlots()
    for (let i = 0; i < MEALS_SLOTS; i++) {
      const v = value[i]
      slots[i] = typeof v === 'string' ? v : ''
    }
    return slots
  }
  if (typeof value === 'string' && value) {
    const slots = emptyMealsSlots()
    slots[0] = value
    return slots
  }
  return emptyMealsSlots()
}
