import { useState } from 'react'
import type { AppPage } from './types'
import { AvailabilityPage } from './components/AvailabilityPage'
import { BackupHistory } from './components/BackupHistory'
import { BottomSlider } from './components/BottomSlider'
import { CalendarPage } from './components/CalendarPage'
import { Landing } from './components/Landing'
import { SchedulingPage } from './components/SchedulingPage'
import { getToken, isCloudConfigured } from './lib/api'
import { useStore } from './hooks/useStore'

function isAuthed(): boolean {
  if (isCloudConfigured()) return Boolean(getToken())
  return sessionStorage.getItem('tcc-dev-auth') === '1'
}

function App() {
  const [authed, setAuthed] = useState(isAuthed)
  const [page, setPage] = useState<AppPage>('calendar')
  const store = useStore(authed)

  if (!authed) {
    return <Landing onAuthenticated={() => setAuthed(true)} />
  }

  if (store.loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream">
        <p className="text-muted">Loading shared schedule…</p>
      </div>
    )
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      {store.syncError && (
        <div className="absolute top-14 left-0 right-0 z-50 bg-terracotta/95 px-3 py-1.5 text-center text-xs text-white">
          {store.syncError}
        </div>
      )}
      {store.cloudEnabled && store.syncing && (
        <div className="absolute top-14 right-3 z-50 rounded-full bg-sage/90 px-2.5 py-0.5 text-[10px] text-white">
          Saving…
        </div>
      )}

      {page === 'calendar' && (
        <CalendarPage assignments={store.state.assignments} />
      )}
      {page === 'availability' && (
        <AvailabilityPage
          state={store.state}
          setPersonRole={store.setPersonRole}
          setAvailability={store.setAvailability}
        />
      )}
      {page === 'scheduling' && (
        <SchedulingPage
          state={store.state}
          setAssignment={store.setAssignment}
          setAssignments={store.setAssignments}
        />
      )}

      {store.cloudEnabled && (
        <BackupHistory
          onRestored={(data, version) => store.replaceState(data, version)}
        />
      )}

      <BottomSlider activePage={page} onPageChange={setPage} />
    </div>
  )
}

export default App
