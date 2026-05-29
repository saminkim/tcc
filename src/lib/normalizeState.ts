import type {
  AppState,
  Assignments,
  AssignmentHistoryEntry,
  CustomEvent,
} from '../types'
import { DEFAULT_RECURRENCE, ROLES } from '../types'
import {
  defaultAssignments,
  defaultPersonRoles,
  freshAppState,
} from '../data/defaults'
import { normalizeMealsValue } from '../utils/meals'

export { freshAppState }

function mergeAssignments(parsed: Partial<Assignments> | undefined): Assignments {
  const assignments = defaultAssignments()
  if (!parsed) return assignments

  for (const role of ROLES) {
    if (role === 'Meals') {
      const mealsParsed = parsed.Meals ?? {}
      for (const [key, value] of Object.entries(mealsParsed)) {
        const slots = normalizeMealsValue(value)
        if (slots.some(Boolean)) {
          assignments.Meals[key] = slots
        }
      }
    } else {
      const roleMap = parsed[role] ?? {}
      for (const [key, value] of Object.entries(roleMap)) {
        if (typeof value === 'string' && value) {
          assignments[role][key] = value
        }
      }
    }
  }

  return assignments
}

function normalizeHistory(raw: unknown): AssignmentHistoryEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (entry): entry is AssignmentHistoryEntry =>
      entry &&
      typeof entry === 'object' &&
      typeof (entry as AssignmentHistoryEntry).id === 'string' &&
      typeof (entry as AssignmentHistoryEntry).person === 'string' &&
      typeof (entry as AssignmentHistoryEntry).dateKey === 'string' &&
      ROLES.includes((entry as AssignmentHistoryEntry).role)
  )
}

function normalizeCustomEvents(raw: unknown): CustomEvent[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (event): event is CustomEvent =>
      event &&
      typeof event === 'object' &&
      typeof (event as CustomEvent).id === 'string' &&
      typeof (event as CustomEvent).title === 'string' &&
      typeof (event as CustomEvent).date === 'string'
  ).map((event) => ({
    ...event,
    startTime: event.startTime ?? '10:00',
    endTime: event.endTime ?? '11:00',
    recurrence: event.recurrence ?? DEFAULT_RECURRENCE,
  }))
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
    assignmentHistory: normalizeHistory(parsed.assignmentHistory),
    customEvents: normalizeCustomEvents(parsed.customEvents),
  }
}
