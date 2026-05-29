import { format, isSameMonth, isToday } from 'date-fns'
import type { Assignments, Role } from '../types'
import { isMealsRole, MEALS_SLOTS } from '../types'
import {
  dateKey,
  getMonthDays,
  isFullCalendarRole,
  isSchedulableDay,
  isSundayInMonth,
  monthId,
  WEEKDAY_LABELS,
} from '../utils/calendar'
import {
  countFilledMealsSlots,
  getMealsSlots,
  isMealsFullyAssigned,
} from '../utils/meals'
import { getHigherPriorityAssignees } from '../utils/rotaHierarchy'

type CalendarMode = 'view' | 'schedule' | 'availability'

interface MonthCalendarProps {
  month: Date
  role?: Role
  sectionId?: string
  allAssignments?: Assignments
  assignments?: Record<string, string>
  mealsAssignments?: Record<string, string[]>
  mode: CalendarMode
  assignOptions?: string[]
  onAssign?: (dateKey: string, person: string) => void
  onMealsAssign?: (dateKey: string, slot: number, person: string) => void
  availability?: Record<string, boolean>
  onToggleAvailability?: (dateKey: string) => void
}

export function MonthCalendar({
  month,
  role,
  sectionId,
  allAssignments,
  assignments = {},
  mealsAssignments = {},
  mode,
  assignOptions = [],
  onAssign,
  onMealsAssign,
  availability = {},
  onToggleAvailability,
}: MonthCalendarProps) {
  const days = getMonthDays(month)
  const isMeals = role != null && isMealsRole(role)

  return (
    <section className="mb-8 scroll-mt-[calc(8.5rem+env(safe-area-inset-top,0px))] sm:mb-10 sm:scroll-mt-36" id={sectionId ?? monthId(month)}>
      <h3 className="mb-2 font-serif text-lg font-medium text-sage-dark sm:mb-3 sm:text-xl">
        {format(month, 'MMMM yyyy')}
      </h3>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
        {WEEKDAY_LABELS.map((d, i) => (
          <div
            key={`${d}-${i}`}
            className="bg-warm py-1.5 text-center text-[10px] font-medium text-muted sm:py-2 sm:text-xs"
          >
            {d}
          </div>
        ))}
        {days.map((day) => {
          const key = dateKey(day)
          const inMonth = isSameMonth(day, month)
          const sunday = isSundayInMonth(day, month)
          const schedulable = isSchedulableDay(day, month, role)
          const fullCalendar = isFullCalendarRole(role)
          const mealsSlots = isMeals ? getMealsSlots(mealsAssignments, key) : []
          const assigned = !isMeals ? assignments[key] : undefined
          const isAvail = availability[key] === true
          const unassignedSunday =
            mode === 'schedule' &&
            schedulable &&
            (isMeals
              ? !isMealsFullyAssigned(mealsSlots)
              : !assigned)
          const skippedMealsSunday = isMeals && sunday && !schedulable
          const availabilityActive =
            mode !== 'availability' || !role || schedulable
          const hierarchyBlocked =
            role && allAssignments
              ? getHigherPriorityAssignees(allAssignments, key, role)
              : []

          if (!inMonth) {
            return <div key={key} className="min-h-[3.25rem] bg-cream/50 sm:min-h-[4.5rem]" />
          }

          const dimmed =
            (mode === 'availability' && !availabilityActive) ||
            (mode !== 'availability' && skippedMealsSunday)

          return (
            <div
              key={key}
              className={`min-h-[3.25rem] bg-white p-1 sm:min-h-[4.5rem] sm:p-1.5 ${
                fullCalendar && mode !== 'availability' ? 'sm:min-h-[5rem]' : ''
              } ${
                unassignedSunday
                  ? 'bg-red-50 ring-2 ring-inset ring-red-400'
                  : schedulable
                    ? 'ring-1 ring-inset ring-sage/25'
                    : ''
              } ${isToday(day) && !unassignedSunday ? 'bg-sage/5' : ''} ${dimmed ? 'opacity-35' : ''}`}
            >
              <span
                className={`text-[11px] font-medium sm:text-xs ${
                  unassignedSunday
                    ? 'text-red-600'
                    : schedulable
                      ? 'text-sage-dark'
                      : 'text-muted'
                } ${isToday(day) ? 'text-terracotta' : ''}`}
              >
                {format(day, 'd')}
              </span>

              {mode === 'view' && schedulable && !isMeals && (
                <p
                  className={`mt-0.5 line-clamp-2 rounded-md px-0.5 py-0.5 text-[10px] font-medium leading-tight sm:mt-1 sm:truncate sm:px-1 ${
                    assigned
                      ? 'bg-sage/12 text-sage-dark'
                      : 'text-muted/50'
                  }`}
                >
                  {assigned || '—'}
                </p>
              )}

              {mode === 'view' && schedulable && isMeals && (
                <div className="mt-0.5 space-y-0.5 sm:mt-1">
                  {mealsSlots.map((name, i) => (
                    <p
                      key={i}
                      className={`truncate rounded-md px-0.5 py-0.5 text-[9px] font-medium leading-tight sm:px-1 sm:text-[10px] ${
                        name
                          ? 'bg-sage/12 text-sage-dark'
                          : 'text-muted/50'
                      }`}
                    >
                      {name || '—'}
                    </p>
                  ))}
                </div>
              )}

              {mode === 'schedule' && schedulable && !isMeals && onAssign && (
                <select
                  value={assigned ?? ''}
                  onChange={(e) => onAssign(key, e.target.value)}
                  className={`mt-0.5 w-full rounded border px-0.5 py-2 text-base outline-none focus:border-sage sm:mt-1 sm:py-1 sm:text-[10px] ${
                    unassignedSunday
                      ? 'border-red-300 bg-red-50/80'
                      : 'border-border bg-cream'
                  }`}
                  aria-label={`${role} on ${key}`}
                >
                  <option value="">—</option>
                  {assignOptions
                    .filter(
                      (name) =>
                        name === assigned || !hierarchyBlocked.includes(name)
                    )
                    .map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}

              {mode === 'schedule' && schedulable && isMeals && onMealsAssign && (
                <div className="mt-0.5 space-y-0.5 sm:mt-1">
                  {Array.from({ length: MEALS_SLOTS }, (_, slot) => {
                    const value = mealsSlots[slot] ?? ''
                    const filled = countFilledMealsSlots(mealsSlots)
                    const slotUnassigned = filled < MEALS_SLOTS && !value
                    return (
                      <select
                        key={slot}
                        value={value}
                        onChange={(e) => onMealsAssign(key, slot, e.target.value)}
                        className={`w-full rounded border px-0.5 py-1.5 text-base outline-none focus:border-sage sm:py-0.5 sm:text-[9px] ${
                          slotUnassigned
                            ? 'border-red-300 bg-red-50/80'
                            : 'border-border bg-cream'
                        }`}
                        aria-label={`Meals slot ${slot + 1} on ${key}`}
                      >
                        <option value="">—</option>
                        {assignOptions
                          .filter(
                            (name) =>
                              name === value ||
                              (!mealsSlots.includes(name) &&
                                !hierarchyBlocked.includes(name))
                          )
                          .map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                      </select>
                    )
                  })}
                </div>
              )}

              {mode === 'availability' && availabilityActive && onToggleAvailability && (
                <button
                  type="button"
                  onClick={() => onToggleAvailability(key)}
                  className={`mt-0.5 min-h-[2rem] w-full touch-manipulation rounded-md py-1.5 text-[10px] font-medium transition active:scale-95 sm:mt-1 sm:min-h-0 sm:py-1 ${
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
