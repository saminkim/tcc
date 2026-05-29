import { useEffect, useMemo, useRef } from 'react'
import type { Assignments, Role } from '../types'
import { getFutureMonths, monthId } from '../utils/calendar'
import { MiniCalendar } from './MiniCalendar'
import { MonthCalendar } from './MonthCalendar'

interface CalendarScrollViewProps {
  role: Role
  assignments: Assignments
  mode: 'view' | 'schedule'
  assignOptions?: string[]
  onAssign?: (dateKey: string, person: string) => void
}

export function CalendarScrollView({
  role,
  assignments,
  mode,
  assignOptions = [],
  onAssign,
}: CalendarScrollViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const months = useMemo(() => getFutureMonths(new Date()), [])
  const didScrollRef = useRef(false)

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
        className="scrollbar-thin h-full overflow-y-auto px-4 pb-44 pt-20 pr-16"
      >
        {months.map((month) => (
          <MonthCalendar
            key={month.toISOString()}
            month={month}
            role={role}
            assignments={assignments[role]}
            mode={mode === 'view' ? 'view' : 'schedule'}
            assignOptions={assignOptions}
            onAssign={onAssign}
          />
        ))}
      </div>
      <MiniCalendar onNavigateToMonth={navigateToMonth} />
    </div>
  )
}
