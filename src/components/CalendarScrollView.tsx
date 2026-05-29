import { useEffect, useMemo, useRef } from 'react'
import type { Assignments, AssignmentHistoryEntry, PersonRoles, Role } from '../types'
import { isMealsRole } from '../types'
import { getFutureMonths, monthId } from '../utils/calendar'
import { FloatingSideTools } from './FloatingSideTools'
import { MonthCalendar } from './MonthCalendar'

interface CalendarScrollViewProps {
  role: Role
  assignments: Assignments
  mode: 'view' | 'schedule'
  assignOptions?: string[]
  onAssign?: (dateKey: string, person: string) => void
  onMealsAssign?: (dateKey: string, slot: number, person: string) => void
  assignmentHistory?: AssignmentHistoryEntry[]
  showAssignmentHistory?: boolean
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
}

export function CalendarScrollView({
  role,
  assignments,
  mode,
  assignOptions = [],
  onAssign,
  onMealsAssign,
  assignmentHistory = [],
  showAssignmentHistory = false,
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
}: CalendarScrollViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const months = useMemo(() => getFutureMonths(new Date()), [])
  const didScrollRef = useRef(false)
  const isMeals = isMealsRole(role)

  useEffect(() => {
    if (didScrollRef.current) return
    didScrollRef.current = true
    const el = document.getElementById(monthId(new Date()))
    el?.scrollIntoView({ behavior: 'auto', block: 'start' })
  }, [])

  function navigateToMonth(month: Date) {
    const el = document.getElementById(monthId(month))
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative h-full min-h-0">
      <div
        ref={scrollRef}
        className="scrollbar-thin safe-area-px header-tab-offset fab-gutter h-full overflow-y-auto overscroll-contain nav-bottom-offset-lg"
      >
        {months.map((month) => (
          <MonthCalendar
            key={month.toISOString()}
            month={month}
            role={role}
            allAssignments={assignments}
            assignments={isMeals ? {} : (assignments[role] as Record<string, string>)}
            mealsAssignments={isMeals ? assignments.Meals : {}}
            mode={mode === 'view' ? 'view' : 'schedule'}
            assignOptions={assignOptions}
            onAssign={onAssign}
            onMealsAssign={onMealsAssign}
          />
        ))}
      </div>

      <FloatingSideTools
        onNavigateToMonth={navigateToMonth}
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={onSetPersonRole}
        assignmentHistory={assignmentHistory}
        showAssignmentHistory={showAssignmentHistory}
        mobileSheetAboveNav
      />
    </div>
  )
}
