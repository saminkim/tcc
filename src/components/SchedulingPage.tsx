import { useMemo } from 'react'
import type { AppState, PersonRoles, Role } from '../types'
import { autoAssignRole } from '../utils/assign'
import { AssignButton } from './AssignButton'
import { CalendarScrollView } from './CalendarScrollView'

interface SchedulingPageProps {
  state: AppState
  activeRole: Role
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
  setAssignment: (role: Role, key: string, person: string) => void
  setMealsAssignment: (key: string, slot: number, person: string) => void
  applyAutoAssign: (role: Role, assignments: AppState['assignments']) => void
}

export function SchedulingPage({
  state,
  activeRole,
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
  setAssignment,
  setMealsAssignment,
  applyAutoAssign,
}: SchedulingPageProps) {
  const capablePeople = useMemo(
    () =>
      Object.entries(state.personRoles)
        .filter(([, roles]) => roles[activeRole])
        .map(([name]) => name)
        .sort(),
    [state.personRoles, activeRole]
  )

  function handleAssign(months: Date[]) {
    const next = autoAssignRole(
      activeRole,
      state.personRoles,
      state.availability,
      state.assignments,
      months
    )
    applyAutoAssign(activeRole, next)
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <CalendarScrollView
        role={activeRole}
        assignments={state.assignments}
        mode="schedule"
        assignOptions={capablePeople}
        onAssign={(key, person) => setAssignment(activeRole, key, person)}
        onMealsAssign={setMealsAssignment}
        assignmentHistory={state.assignmentHistory}
        showAssignmentHistory
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={onSetPersonRole}
      />
      <div className="pointer-events-none fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 safe-area-px sm:bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))]">
        <AssignButton role={activeRole} onAssign={handleAssign} />
      </div>
    </div>
  )
}
