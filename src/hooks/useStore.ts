import { useCallback, useEffect, useState } from 'react'
import type {
  AppState,
  AssignmentHistoryEntry,
  Assignments,
  CustomEvent,
  Role,
} from '../types'
import { isMealsRole, isRotaHierarchyRole, ROTA_HIERARCHY } from '../types'
import { freshAppState, normalizeAppState } from '../lib/normalizeState'
import { defaultPersonRoles } from '../data/defaults'
import { setMealsSlot } from '../utils/meals'
import { diffRoleAssignments } from '../utils/assignmentHistory'
import {
  applyRotaHierarchyAfterAssign,
  getHigherPriorityAssignees,
} from '../utils/rotaHierarchy'

const STORAGE_KEY = 'tcc-sunday-schedule-v6'
const LEGACY_KEYS = [
  'tcc-sunday-schedule-v5',
  'tcc-sunday-schedule-v4',
  'tcc-sunday-schedule-v3',
  'tcc-sunday-schedule-v2',
  'tcc-sunday-schedule',
]

function loadState(): AppState {
  try {
    const current = localStorage.getItem(STORAGE_KEY)
    if (current) return normalizeAppState(JSON.parse(current))

    for (const key of LEGACY_KEYS) {
      const raw = localStorage.getItem(key)
      if (raw) {
        const state = normalizeAppState(JSON.parse(raw))
        return { ...state, personRoles: defaultPersonRoles() }
      }
    }
  } catch {
    /* ignore */
  }
  return freshAppState()
}

function historyId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function appendHistory(
  history: AssignmentHistoryEntry[],
  entries: Omit<AssignmentHistoryEntry, 'id' | 'timestamp'>[]
): AssignmentHistoryEntry[] {
  if (entries.length === 0) return history
  const stamped = entries.map((entry) => ({
    ...entry,
    id: historyId(),
    timestamp: new Date().toISOString(),
  }))
  return [...history, ...stamped]
}

export { defaultPersonRoles } from '../data/defaults'

export function useStore() {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const setPersonRole = useCallback((person: string, role: Role, enabled: boolean) => {
    setState((s) => ({
      ...s,
      personRoles: {
        ...s.personRoles,
        [person]: { ...s.personRoles[person], [role]: enabled },
      },
    }))
  }, [])

  const setAvailability = useCallback(
    (person: string, key: string, available: boolean) => {
      setState((s) => ({
        ...s,
        availability: {
          ...s.availability,
          [person]: { ...s.availability[person], [key]: available },
        },
      }))
    },
    []
  )

  const setAssignment = useCallback((role: Role, key: string, person: string) => {
    if (isMealsRole(role)) return

    setState((s) => {
      if (
        person &&
        isRotaHierarchyRole(role) &&
        getHigherPriorityAssignees(s.assignments, key, role).includes(person)
      ) {
        return s
      }

      const before = s.assignments
      const roleMap = { ...before[role] }
      if (person) roleMap[key] = person
      else delete roleMap[key]

      let after: Assignments = { ...before, [role]: roleMap }
      if (person && isRotaHierarchyRole(role)) {
        after = applyRotaHierarchyAfterAssign(after, key, person, role)
      }

      const historyEntries = isRotaHierarchyRole(role)
        ? ROTA_HIERARCHY.flatMap((r) => diffRoleAssignments(r, before, after))
        : diffRoleAssignments(role, before, after)

      return {
        ...s,
        assignments: after,
        assignmentHistory: appendHistory(s.assignmentHistory, historyEntries),
      }
    })
  }, [])

  const setMealsAssignment = useCallback(
    (key: string, slot: number, person: string) => {
      setState((s) => {
        if (
          person &&
          getHigherPriorityAssignees(s.assignments, key, 'Meals').includes(
            person
          )
        ) {
          return s
        }

        const before = s.assignments
        const mealsMap = setMealsSlot(before.Meals, key, slot, person)
        const after = { ...before, Meals: mealsMap }
        const historyEntries = diffRoleAssignments('Meals', before, after)

        return {
          ...s,
          assignments: after,
          assignmentHistory: appendHistory(s.assignmentHistory, historyEntries),
        }
      })
    },
    []
  )

  const setAssignments = useCallback((assignments: Assignments) => {
    setState((s) => ({ ...s, assignments }))
  }, [])

  const applyAutoAssign = useCallback(
    (role: Role, assignments: Assignments) => {
      setState((s) => {
        const historyEntries = isRotaHierarchyRole(role)
          ? ROTA_HIERARCHY.flatMap((r) =>
              diffRoleAssignments(r, s.assignments, assignments)
            )
          : diffRoleAssignments(role, s.assignments, assignments)
        return {
          ...s,
          assignments,
          assignmentHistory: appendHistory(s.assignmentHistory, historyEntries),
        }
      })
    },
    []
  )

  const addCustomEvent = useCallback((event: CustomEvent) => {
    setState((s) => ({
      ...s,
      customEvents: [...s.customEvents, event],
    }))
  }, [])

  const updateCustomEvent = useCallback((event: CustomEvent) => {
    setState((s) => ({
      ...s,
      customEvents: s.customEvents.map((e) => (e.id === event.id ? event : e)),
    }))
  }, [])

  const deleteCustomEvent = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      customEvents: s.customEvents.filter((e) => e.id !== id),
    }))
  }, [])

  return {
    state,
    setPersonRole,
    setAvailability,
    setAssignment,
    setMealsAssignment,
    setAssignments,
    applyAutoAssign,
    addCustomEvent,
    updateCustomEvent,
    deleteCustomEvent,
  }
}
