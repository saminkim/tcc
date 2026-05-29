import type { Assignments, PersonRoles, Role } from '../types'
import { CalendarScrollView } from './CalendarScrollView'
import { FloatingExportIcs } from './FloatingExportIcs'

interface CalendarPageProps {
  assignments: Assignments
  activeRole: Role
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
}

export function CalendarPage({
  assignments,
  activeRole,
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
}: CalendarPageProps) {
  return (
    <div className="relative h-dvh overflow-hidden">
      <CalendarScrollView
        role={activeRole}
        assignments={assignments}
        mode="view"
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={onSetPersonRole}
      />
      <FloatingExportIcs role={activeRole} assignments={assignments} />
    </div>
  )
}
