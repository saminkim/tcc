import { useState } from 'react'
import type { AppPage } from './types'
import { AvailabilityPage } from './components/AvailabilityPage'
import { BottomSlider } from './components/BottomSlider'
import { CalendarPage } from './components/CalendarPage'
import { Landing } from './components/Landing'
import { SchedulingPage } from './components/SchedulingPage'
import { useStore } from './hooks/useStore'

function App() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem('tcc-auth') === '1'
  )
  const [page, setPage] = useState<AppPage>('calendar')
  const store = useStore()

  if (!authed) {
    return <Landing onAuthenticated={() => setAuthed(true)} />
  }

  return (
    <div className="relative h-dvh overflow-hidden">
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

      <BottomSlider activePage={page} onPageChange={setPage} />
    </div>
  )
}

export default App
