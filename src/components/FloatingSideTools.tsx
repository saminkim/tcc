import type { AssignmentHistoryEntry, PersonRoles, Role } from '../types'
import { AssignmentHistoryPanel } from './AssignmentHistoryPanel'
import { MiniCalendar } from './MiniCalendar'
import { PersonCapabilitiesPanel } from './PersonCapabilitiesPanel'

interface FloatingSideToolsProps {
  onNavigateToMonth: (month: Date) => void
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
  assignmentHistory?: AssignmentHistoryEntry[]
  showAssignmentHistory?: boolean
  /** Lift person sheet above bottom nav on Availability / Scheduling */
  mobileSheetAboveNav?: boolean
}

export function FloatingSideTools({
  onNavigateToMonth,
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
  assignmentHistory = [],
  showAssignmentHistory = false,
  mobileSheetAboveNav = false,
}: FloatingSideToolsProps) {
  return (
    <aside
      className="fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-30 flex flex-col gap-1.5 sm:right-[max(1rem,env(safe-area-inset-right))] sm:top-[calc(3.25rem+env(safe-area-inset-top,0px))] sm:gap-2"
      aria-label="Calendar tools"
    >
      <MiniCalendar onNavigateToMonth={onNavigateToMonth} embedded />
      <PersonCapabilitiesPanel
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={onSetPersonRole}
        embedded
        mobileSheetAboveNav={mobileSheetAboveNav}
      />
      {showAssignmentHistory && (
        <AssignmentHistoryPanel
          history={assignmentHistory}
          embedded
          mobileSheetAboveNav={mobileSheetAboveNav}
        />
      )}
    </aside>
  )
}
