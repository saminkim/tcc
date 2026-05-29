import { useEffect, useState } from 'react'
import type { AppPage, NavPage, Role } from './types'
import { getVisibleRolesForPerson, PEOPLE } from './types'
import { AppHeader } from './components/AppHeader'
import { AvailabilityPage } from './components/AvailabilityPage'
import { BottomSlider } from './components/BottomSlider'
import { GlobalCalendarPage } from './components/GlobalCalendarPage'
import { Landing } from './components/Landing'
import { SchedulingPage } from './components/SchedulingPage'
import { useStore } from './hooks/useStore'

function App() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem('tcc-auth') === '1'
  )
  const [page, setPage] = useState<AppPage>('global')
  const [activeRole, setActiveRole] = useState<Role>('Preaching')
  const [selectedPerson, setSelectedPerson] = useState<string>(PEOPLE[0])
  const store = useStore()

  useEffect(() => {
    if (page === 'global') return
    const visible = getVisibleRolesForPerson(
      selectedPerson,
      store.state.personRoles
    )
    setActiveRole((current) => {
      if (visible.length === 0) return current
      return visible.includes(current) ? current : visible[0]
    })
  }, [selectedPerson, store.state.personRoles, page])

  if (!authed) {
    return <Landing onAuthenticated={() => setAuthed(true)} />
  }

  function goHome() {
    setPage('global')
  }

  function handleRoleChange(role: Role) {
    setActiveRole(role)
  }

  function handleNavChange(navPage: NavPage) {
    setPage(navPage)
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <AppHeader
        onHome={goHome}
        activePage={page}
        onNavChange={handleNavChange}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        selectedPerson={selectedPerson}
        personRoles={store.state.personRoles}
      />

      {page === 'global' && (
        <GlobalCalendarPage
          state={store.state}
          selectedPerson={selectedPerson}
          onPersonChange={setSelectedPerson}
          personRoles={store.state.personRoles}
          onSetPersonRole={store.setPersonRole}
          onAddEvent={store.addCustomEvent}
          onUpdateEvent={store.updateCustomEvent}
          onDeleteEvent={store.deleteCustomEvent}
        />
      )}
      {page === 'availability' && (
        <AvailabilityPage
          state={store.state}
          activeRole={activeRole}
          selectedPerson={selectedPerson}
          onPersonChange={setSelectedPerson}
          personRoles={store.state.personRoles}
          setPersonRole={store.setPersonRole}
          setAvailability={store.setAvailability}
        />
      )}
      {page === 'scheduling' && (
        <SchedulingPage
          state={store.state}
          activeRole={activeRole}
          selectedPerson={selectedPerson}
          onPersonChange={setSelectedPerson}
          personRoles={store.state.personRoles}
          onSetPersonRole={store.setPersonRole}
          setAssignment={store.setAssignment}
          setMealsAssignment={store.setMealsAssignment}
          applyAutoAssign={store.applyAutoAssign}
        />
      )}

      {page !== 'global' && (
        <BottomSlider activePage={page} onPageChange={handleNavChange} />
      )}
    </div>
  )
}

export default App
