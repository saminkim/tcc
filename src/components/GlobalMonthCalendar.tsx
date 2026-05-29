import { endOfMonth, format, isSameMonth, isToday, startOfMonth } from 'date-fns'
import type { Assignments, CustomEvent, Role } from '../types'
import {
  CUSTOM_EVENT_COLOR,
  isMealsRole,
  ROLE_COLORS,
  ROLE_LABELS,
  ROLES,
} from '../types'
import {
  dateKey,
  getMonthDays,
  monthId,
  WEEKDAY_LABELS,
} from '../utils/calendar'
import { getMealsSlots } from '../utils/meals'
import { expandCustomEventsInRange, type Occurrence } from '../utils/recurrence'

export type CalendarLayer = Role | 'events'
export type LayerVisibility = Record<CalendarLayer, boolean>

export function defaultLayerVisibility(): LayerVisibility {
  return {
    Preaching: true,
    Leading: true,
    Music: true,
    Kids: true,
    Meals: true,
    MSoc: true,
    WSoc: true,
    events: true,
  }
}

interface DayItem {
  kind: 'role' | 'event'
  role?: Role
  label: string
  sublabel?: string
  color: string
  eventId?: string
}

interface GlobalMonthCalendarProps {
  month: Date
  assignments: Assignments
  customEvents: CustomEvent[]
  visibleLayers: LayerVisibility
  activeRole?: Role
  onDayClick?: (dateKey: string) => void
  onEventClick?: (eventId: string) => void
}

function buildDayItems(
  key: string,
  assignments: Assignments,
  occurrences: Occurrence[],
  visibleLayers: LayerVisibility
): DayItem[] {
  const items: DayItem[] = []

  for (const role of ROLES) {
    if (!visibleLayers[role]) continue

    if (isMealsRole(role)) {
      const slots = getMealsSlots(assignments.Meals, key).filter(Boolean)
      for (const name of slots) {
        items.push({
          kind: 'role',
          role,
          label: ROLE_LABELS[role],
          sublabel: name,
          color: ROLE_COLORS[role],
        })
      }
    } else {
      const person = (assignments[role] as Record<string, string>)[key]
      if (person) {
        items.push({
          kind: 'role',
          role,
          label: ROLE_LABELS[role],
          sublabel: person,
          color: ROLE_COLORS[role],
        })
      }
    }
  }

  if (visibleLayers.events) {
    for (const occ of occurrences) {
      if (occ.dateKey !== key) continue
      items.push({
        kind: 'event',
        label: occ.title,
        sublabel: `${occ.startTime}–${occ.endTime}`,
        color: occ.color ?? CUSTOM_EVENT_COLOR,
        eventId: occ.eventId,
      })
    }
  }

  return items
}

export function GlobalMonthCalendar({
  month,
  assignments,
  customEvents,
  visibleLayers,
  activeRole,
  onDayClick,
  onEventClick,
}: GlobalMonthCalendarProps) {
  const days = getMonthDays(month)
  const rangeStart = startOfMonth(month)
  const rangeEnd = endOfMonth(month)
  const expandedEvents = expandCustomEventsInRange(
    customEvents,
    rangeStart,
    rangeEnd
  )

  return (
    <section
      className="mb-8 scroll-mt-[calc(8.5rem+env(safe-area-inset-top,0px))] sm:mb-10 sm:scroll-mt-36"
      id={monthId(month)}
    >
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
          const items = inMonth
            ? buildDayItems(key, assignments, expandedEvents, visibleLayers)
            : []

          if (!inMonth) {
            return (
              <div key={key} className="min-h-[4.5rem] bg-cream/50 sm:min-h-[5.5rem]" />
            )
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => onDayClick?.(key)}
              className={`min-h-[4.5rem] bg-white p-1 text-left sm:min-h-[5.5rem] sm:p-1.5 ${
                isToday(day) ? 'bg-sage/5 ring-1 ring-inset ring-sage/20' : ''
              } hover:bg-cream/80 active:bg-cream`}
            >
              <span
                className={`text-[11px] font-medium sm:text-xs ${
                  isToday(day) ? 'text-terracotta' : 'text-ink'
                }`}
              >
                {format(day, 'd')}
              </span>
              <div className="mt-0.5 space-y-0.5">
                {items.slice(0, 4).map((item, i) => (
                  <div
                    key={`${item.kind}-${i}`}
                    onClick={(e) => {
                      if (item.kind === 'event' && item.eventId) {
                        e.stopPropagation()
                        onEventClick?.(item.eventId)
                      }
                    }}
                    className={`truncate rounded px-1 py-0.5 text-[8px] font-medium leading-tight text-white sm:text-[9px] ${
                      item.role && activeRole === item.role
                        ? 'ring-1 ring-white/80 ring-offset-1 ring-offset-transparent'
                        : ''
                    }`}
                    style={{ backgroundColor: item.color }}
                    title={
                      item.sublabel
                        ? `${item.label}: ${item.sublabel}`
                        : item.label
                    }
                  >
                    {item.sublabel
                      ? `${item.label}: ${item.sublabel.split(' ')[0]}`
                      : item.label}
                  </div>
                ))}
                {items.length > 4 && (
                  <span className="block px-1 text-[8px] text-muted">
                    +{items.length - 4} more
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

interface ToggleableRoleLegendProps {
  visibility: LayerVisibility
  onToggle: (layer: CalendarLayer) => void
}

function LegendChip({
  label,
  color,
  visible,
  onToggle,
  variant = 'rota',
}: {
  label: string
  color: string
  visible: boolean
  onToggle: () => void
  variant?: 'rota' | 'soc'
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={visible}
      className={`inline-flex min-h-[2rem] shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition sm:min-h-0 sm:py-1 sm:text-xs ${
        visible
          ? variant === 'soc'
            ? 'text-sage-dark ring-1 ring-sage/20 shadow-sm'
            : 'text-white shadow-sm'
          : 'border border-border bg-cream text-muted line-through opacity-60'
      }`}
      style={
        visible
          ? {
              backgroundColor: variant === 'soc' ? `${color}cc` : color,
            }
          : undefined
      }
    >
      {label}
    </button>
  )
}

export function ToggleableRoleLegend({
  visibility,
  onToggle,
}: ToggleableRoleLegendProps) {
  return (
    <div className="touch-pan-x -mx-1 mb-4 overflow-x-auto pb-1 scrollbar-thin sm:mx-0 sm:overflow-visible sm:pb-0">
      <div className="flex w-max min-w-full flex-nowrap gap-1.5 px-1 sm:w-auto sm:flex-wrap sm:gap-2 sm:px-0">
      {ROLES.map((role) => (
        <LegendChip
          key={role}
          label={ROLE_LABELS[role]}
          color={ROLE_COLORS[role]}
          visible={visibility[role]}
          onToggle={() => onToggle(role)}
          variant={role === 'MSoc' || role === 'WSoc' ? 'soc' : 'rota'}
        />
      ))}
      <LegendChip
        label="Events"
        color={CUSTOM_EVENT_COLOR}
        visible={visibility.events}
        onToggle={() => onToggle('events')}
      />
      </div>
    </div>
  )
}
