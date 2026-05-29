import { useEffect, useMemo } from 'react'
import type { AppState, PersonRoles, Role } from '../types'
import { ROLE_LABELS } from '../types'
import { isFullCalendarRole } from '../utils/calendar'
import { getFutureMonths, monthId } from '../utils/calendar'
import { FloatingSideTools } from './FloatingSideTools'
import { MonthCalendar } from './MonthCalendar'

interface AvailabilityPageProps {
  state: AppState
  activeRole: Role
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  setPersonRole: (person: string, role: Role, enabled: boolean) => void
  setAvailability: (person: string, key: string, available: boolean) => void
}

export function AvailabilityPage({
  state,
  activeRole,
  selectedPerson,
  onPersonChange,
  personRoles,
  setPersonRole,
  setAvailability,
}: AvailabilityPageProps) {
  const months = useMemo(() => getFutureMonths(new Date()), [])
  const personAvailability = state.availability[selectedPerson] ?? {}
  const fullCalendar = isFullCalendarRole(activeRole)

  function toggleDay(key: string) {
    const currentlyAvailable = personAvailability[key] === true
    setAvailability(selectedPerson, key, !currentlyAvailable)
  }

  function navigateToMonth(month: Date) {
    document.getElementById(`${monthId(month)}-${activeRole}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  useEffect(() => {
    document
      .getElementById(`${monthId(new Date())}-${activeRole}`)
      ?.scrollIntoView({ behavior: 'auto', block: 'start' })
  }, [activeRole])

  return (
    <div className="relative h-dvh overflow-hidden">
      <div className="scrollbar-thin safe-area-px header-tab-offset fab-gutter nav-bottom-offset h-full overflow-y-auto overscroll-contain">
        <p className="pb-3 pt-2 text-xs text-muted">
          Mark <strong>{selectedPerson}</strong> as available for{' '}
          <strong>{fullCalendar ? 'any day' : 'Sundays'}</strong> on the{' '}
          <strong>{ROLE_LABELS[activeRole]}</strong> calendar. Use the person icon
          to change who you are or edit role capabilities.
        </p>

        {months.map((month) => (
          <MonthCalendar
            key={`${month.toISOString()}-${activeRole}`}
            month={month}
            role={activeRole}
            mode="availability"
            availability={personAvailability}
            onToggleAvailability={toggleDay}
            sectionId={`${monthId(month)}-${activeRole}`}
          />
        ))}
      </div>

      <FloatingSideTools
        onNavigateToMonth={navigateToMonth}
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={setPersonRole}
        mobileSheetAboveNav
      />
    </div>
  )
}
