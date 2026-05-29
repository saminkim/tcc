import { useCallback, useEffect, useRef, useState } from 'react'
import type { AppState, Assignments, Role } from '../types'
import { freshAppState, normalizeAppState, isEmptyCloudData } from '../lib/normalizeState'
import {
  fetchSchedule,
  isCloudConfigured,
  saveSchedule,
} from '../lib/api'

const STORAGE_KEY = 'tcc-sunday-schedule-v3'
const LEGACY_KEYS = ['tcc-sunday-schedule-v2', 'tcc-sunday-schedule']

function loadLocalCache(): AppState {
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

function cacheLocally(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export { defaultPersonRoles } from '../data/defaults'

export function useStore(enabled: boolean) {
  const cloud = isCloudConfigured()
  const [state, setState] = useState<AppState>(loadLocalCache)
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(cloud && enabled)
  const [syncing, setSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const versionRef = useRef(0)
  const skipNextSave = useRef(false)
  const mounted = useRef(false)

  const applyRemote = useCallback((data: unknown, nextVersion: number) => {
    skipNextSave.current = true
    setState(normalizeAppState(data))
    setVersion(nextVersion)
    versionRef.current = nextVersion
  }, [])

  const refreshFromCloud = useCallback(async () => {
    if (!cloud || !enabled) return
    try {
      const remote = await fetchSchedule()
      if (remote.version > versionRef.current) {
        applyRemote(remote.data, remote.version)
        cacheLocally(normalizeAppState(remote.data))
      }
      setSyncError(null)
    } catch (e) {
      setSyncError(e instanceof Error ? e.message : 'Sync failed')
    }
  }, [cloud, enabled, applyRemote])

  const pushToCloud = useCallback(
    async (next: AppState, summary: string) => {
      if (!cloud || !enabled) return
      setSyncing(true)
      try {
        const result = await saveSchedule(next, versionRef.current, summary)
        versionRef.current = result.version
        setVersion(result.version)
        setSyncError(null)
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Save failed'
        if (msg.includes('Conflict')) {
          await refreshFromCloud()
        }
        setSyncError(msg)
      } finally {
        setSyncing(false)
      }
    },
    [cloud, enabled, refreshFromCloud]
  )

  useEffect(() => {
    if (!enabled) return
    if (!cloud) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function init() {
      setLoading(true)
      try {
        const remote = await fetchSchedule()
        if (cancelled) return

        if (isEmptyCloudData(remote.data)) {
          const local = loadLocalCache()
          const hasLocal =
            Object.keys(local.availability).length > 0 ||
            Object.values(local.assignments).some((m) => Object.keys(m).length > 0)
          const seed = hasLocal ? local : freshAppState()
          const saved = await saveSchedule(seed, remote.version, 'Initial schedule')
          applyRemote(seed, saved.version)
          cacheLocally(seed)
        } else {
          applyRemote(remote.data, remote.version)
          cacheLocally(normalizeAppState(remote.data))
        }
        setSyncError(null)
      } catch (e) {
        setSyncError(e instanceof Error ? e.message : 'Could not load schedule')
        setState(loadLocalCache())
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    init()
    return () => {
      cancelled = true
    }
  }, [enabled, cloud, applyRemote])

  useEffect(() => {
    if (!cloud || !enabled || loading) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') refreshFromCloud()
    }, 8000)
    return () => clearInterval(id)
  }, [cloud, enabled, loading, refreshFromCloud])

  useEffect(() => {
    if (!enabled) return
    cacheLocally(state)
    if (!cloud) return
    if (loading) return
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }
    if (!mounted.current) {
      mounted.current = true
      return
    }

    const timer = window.setTimeout(() => {
      pushToCloud(state, 'Schedule updated')
    }, 900)
    return () => clearTimeout(timer)
  }, [state, cloud, enabled, loading, pushToCloud])

  const setPersonRole = useCallback((person: string, role: Role, enabledRole: boolean) => {
    setState((s) => ({
      ...s,
      personRoles: {
        ...s.personRoles,
        [person]: { ...s.personRoles[person], [role]: enabledRole },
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

  const replaceState = useCallback(
    (next: AppState, nextVersion: number) => {
      applyRemote(next, nextVersion)
      cacheLocally(normalizeAppState(next))
    },
    [applyRemote]
  )

  return {
    state,
    version,
    loading,
    syncing,
    syncError,
    cloudEnabled: cloud,
    setPersonRole,
    setAvailability,
    setAssignment,
    setAssignments,
    replaceState,
    refreshFromCloud,
  }
}
