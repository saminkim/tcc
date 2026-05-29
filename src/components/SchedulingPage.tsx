import { useMemo, useState } from 'react'
import type { AppState, Role } from '../types'
import { autoAssignRole } from '../utils/assign'
import { AssignButton } from './AssignButton'
import { CalendarScrollView } from './CalendarScrollView'
import { TopTabBar } from './TopTabBar'

interface SchedulingPageProps {
  state: AppState
  setAssignment: (role: Role, key: string, person: string) => void
  setAssignments: (assignments: AppState['assignments']) => void
}

export function SchedulingPage({
  state,
  setAssignment,
  setAssignments,
}: SchedulingPageProps) {
  const [activeRole, setActiveRole] = useState<Role>('Preaching')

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
    setAssignments(next)
  }

  return (
    <div className="relative h-dvh overflow-hidden pb-24">
      <TopTabBar activeRole={activeRole} onRoleChange={setActiveRole} />
      <CalendarScrollView
        role={activeRole}
        assignments={state.assignments}
        mode="schedule"
        assignOptions={capablePeople}
        onAssign={(key, person) => setAssignment(activeRole, key, person)}
      />
      <div className="pointer-events-none fixed bottom-24 left-0 right-0 z-30 px-4">
        <AssignButton role={activeRole} onAssign={handleAssign} />
      </div>
    </div>
  )
}
