import { format, isSameMonth, isToday } from 'date-fns'
import type { Role } from '../types'
import { dateKey, getMonthDays, isSundayInMonth, monthId, WEEKDAY_LABELS } from '../utils/calendar'

type CalendarMode = 'view' | 'schedule' | 'availability'

interface MonthCalendarProps {
  month: Date
  role?: Role
  assignments?: Record<string, string>
  mode: CalendarMode
  assignOptions?: string[]
  onAssign?: (dateKey: string, person: string) => void
  availability?: Record<string, boolean>
  onToggleAvailability?: (dateKey: string) => void
}

export function MonthCalendar({
  month,
  role,
  assignments = {},
  mode,
  assignOptions = [],
  onAssign,
  availability = {},
  onToggleAvailability,
}: MonthCalendarProps) {
  const days = getMonthDays(month)

  return (
    <section className="mb-10 scroll-mt-28" id={monthId(month)}>
      <h3 className="mb-3 font-serif text-xl font-medium text-sage-dark">
        {format(month, 'MMMM yyyy')}
      </h3>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
        {WEEKDAY_LABELS.map((d, i) => (
          <div
            key={`${d}-${i}`}
            className="bg-warm py-2 text-center text-xs font-medium text-muted"
          >
            {d}
          </div>
        ))}
        {days.map((day) => {
          const key = dateKey(day)
          const inMonth = isSameMonth(day, month)
          const sunday = isSundayInMonth(day, month)
          const assigned = assignments[key]
          const isAvail = availability[key] === true
          const unassignedSunday =
            mode === 'schedule' && sunday && !assigned

          if (!inMonth) {
            return <div key={key} className="min-h-[4.5rem] bg-cream/50" />
          }

          const dimmed = mode === 'availability' && !sunday

          return (
            <div
              key={key}
              className={`min-h-[4.5rem] bg-white p-1.5 ${
                unassignedSunday
                  ? 'bg-red-50 ring-2 ring-inset ring-red-400'
                  : sunday
                    ? 'ring-1 ring-inset ring-sage/25'
                    : ''
              } ${isToday(day) && !unassignedSunday ? 'bg-sage/5' : ''} ${dimmed ? 'opacity-35' : ''}`}
            >
              <span
                className={`text-xs font-medium ${
                  unassignedSunday
                    ? 'text-red-600'
                    : sunday
                      ? 'text-sage-dark'
                      : 'text-muted'
                } ${isToday(day) ? 'text-terracotta' : ''}`}
              >
                {format(day, 'd')}
              </span>

              {mode === 'view' && sunday && (
                <p
                  className={`mt-1 truncate rounded-md px-1 py-0.5 text-[10px] font-medium ${
                    assigned
                      ? 'bg-sage/12 text-sage-dark'
                      : 'text-muted/50'
                  }`}
                >
                  {assigned || '—'}
                </p>
              )}

              {mode === 'schedule' && sunday && onAssign && (
                <select
                  value={assigned ?? ''}
                  onChange={(e) => onAssign(key, e.target.value)}
                  className={`mt-1 w-full rounded border px-0.5 py-1 text-[10px] outline-none focus:border-sage ${
                    unassignedSunday
                      ? 'border-red-300 bg-red-50/80'
                      : 'border-border bg-cream'
                  }`}
                  aria-label={`${role} on ${key}`}
                >
                  <option value="">—</option>
                  {assignOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}

              {mode === 'availability' && sunday && onToggleAvailability && (
                <button
                  type="button"
                  onClick={() => onToggleAvailability(key)}
                  className={`mt-1 w-full rounded-md py-1 text-[10px] font-medium transition active:scale-95 ${
                    isAvail
                      ? 'bg-sage/15 text-sage-dark'
                      : 'bg-stone-200/80 text-muted'
                  }`}
                >
                  {isAvail ? 'Available' : 'Unavailable'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
