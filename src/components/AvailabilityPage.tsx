import { useEffect, useMemo, useRef, useState } from 'react'
import type { AppState, PersonRoles, Role } from '../types'
import { PEOPLE, ROLE_LABELS, ROLES } from '../types'
import { getFutureMonths, monthId } from '../utils/calendar'
import { MiniCalendar } from './MiniCalendar'
import { MonthCalendar } from './MonthCalendar'

interface AvailabilityPageProps {
  state: AppState
  setPersonRole: (person: string, role: Role, enabled: boolean) => void
  setAvailability: (person: string, key: string, available: boolean) => void
}

export function AvailabilityPage({
  state,
  setPersonRole,
  setAvailability,
}: AvailabilityPageProps) {
  const [selectedPerson, setSelectedPerson] = useState<string>(PEOPLE[0])
  const didScrollRef = useRef(false)
  const months = useMemo(() => getFutureMonths(new Date()), [])

  const personAvailability = state.availability[selectedPerson] ?? {}
  const roles = state.personRoles[selectedPerson] ?? ({} as PersonRoles)

  function toggleDay(key: string) {
    const currentlyAvailable = personAvailability[key] === true
    setAvailability(selectedPerson, key, !currentlyAvailable)
  }

  function navigateToMonth(month: Date) {
    document.getElementById(monthId(month))?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  useEffect(() => {
    if (didScrollRef.current) return
    didScrollRef.current = true
    document.getElementById(monthId(new Date()))?.scrollIntoView({
      behavior: 'auto',
      block: 'start',
    })
  }, [])

  return (
    <div className="relative h-dvh overflow-y-auto pb-28 pt-4 scrollbar-thin">
      <div className="px-4">
        <label htmlFor="person-select" className="mb-1.5 block text-xs font-medium text-muted">
          Who are you?
        </label>
        <select
          id="person-select"
          value={selectedPerson}
          onChange={(e) => setSelectedPerson(e.target.value)}
          className="w-full appearance-none rounded-xl border border-border bg-cream bg-[length:1rem] bg-[right_0.75rem_center] bg-no-repeat px-3 py-2.5 pr-9 text-ink outline-none focus:border-sage"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b6560'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
          }}
        >
          {PEOPLE.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <p className="mb-2 mt-5 text-xs font-medium text-muted">Role capabilities</p>
        <div className="overflow-hidden rounded-xl border border-border bg-cream/50">
          <div className="flex items-center gap-2 border-b border-border bg-warm/80 px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
              {selectedPerson}
            </span>
            {ROLES.map((role) => (
              <label
                key={role}
                className="flex shrink-0 flex-col items-center gap-0.5"
                title={ROLE_LABELS[role]}
              >
                <span className="text-[9px] font-medium text-muted">
                  {ROLE_LABELS[role]}
                </span>
                <input
                  type="checkbox"
                  checked={roles[role] ?? false}
                  onChange={(e) =>
                    setPersonRole(selectedPerson, role, e.target.checked)
                  }
                  className="size-4 rounded accent-sage"
                  aria-label={`${selectedPerson} — ${ROLE_LABELS[role]}`}
                />
              </label>
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs text-muted">
          Sundays default to <strong>unavailable</strong> — tap to mark{' '}
          <strong>available</strong> for <strong>{selectedPerson}</strong>.
        </p>
      </div>

      <div className="mt-2 px-4 pr-14">
        {months.map((month) => (
          <MonthCalendar
            key={month.toISOString()}
            month={month}
            mode="availability"
            availability={personAvailability}
            onToggleAvailability={toggleDay}
          />
        ))}
      </div>

      <MiniCalendar onNavigateToMonth={navigateToMonth} />
    </div>
  )
}
