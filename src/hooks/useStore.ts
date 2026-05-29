import { useCallback, useEffect, useState } from 'react'
import type { AppState, Assignments, Role } from '../types'
import { freshAppState, normalizeAppState } from '../lib/normalizeState'

const STORAGE_KEY = 'tcc-sunday-schedule-v3'
const LEGACY_KEYS = ['tcc-sunday-schedule-v2', 'tcc-sunday-schedule']

function loadState(): AppState {
  try {
    for (const key of [STORAGE_KEY, ...LEGACY_KEYS]) {
      const raw = localStorage.getItem(key)
      if (raw) return normalizeAppState(JSON.parse(raw))
    }
  } catch {
    /* ignore */
  }
  return freshAppState()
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
    setState((s) => {
      const roleMap = { ...s.assignments[role] }
      if (person) roleMap[key] = person
      else delete roleMap[key]
      return {
        ...s,
        assignments: { ...s.assignments, [role]: roleMap },
      }
    })
  }, [])

  const setAssignments = useCallback((assignments: Assignments) => {
    setState((s) => ({ ...s, assignments }))
  }, [])

  return {
    state,
    setPersonRole,
    setAvailability,
    setAssignment,
    setAssignments,
  }
}
