import {
  addMonths,
  format,
  isBefore,
  isSameMonth,
  isToday,
  startOfMonth,
  subMonths,
} from 'date-fns'
import { useState } from 'react'
import { dateKey, getMonthDays, monthLabel, WEEKDAY_LABELS } from '../utils/calendar'

interface MiniCalendarProps {
  onNavigateToMonth: (month: Date) => void
}

const currentMonthStart = startOfMonth(new Date())

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

export function MiniCalendar({ onNavigateToMonth }: MiniCalendarProps) {
  const [viewMonth, setViewMonth] = useState(() => currentMonthStart)
  const [open, setOpen] = useState(false)
  const days = getMonthDays(viewMonth)
  const canGoPrev = !isSameMonth(viewMonth, currentMonthStart)

  function goPrev(e: React.MouseEvent) {
    e.stopPropagation()
    if (!canGoPrev) return
    setViewMonth((m) => {
      const next = subMonths(m, 1)
      return isBefore(next, currentMonthStart) ? currentMonthStart : next
    })
  }

  function goNext(e: React.MouseEvent) {
    e.stopPropagation()
    setViewMonth((m) => addMonths(m, 1))
  }

  function handleDayClick(day: Date) {
    const month = startOfMonth(day)
    if (isBefore(month, currentMonthStart)) return
    setViewMonth(month)
    onNavigateToMonth(month)
    setOpen(false)
  }

  return (
    <aside
      className="fixed right-4 top-[4.75rem] z-30"
      aria-label="Month navigator"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex size-10 items-center justify-center rounded-full border border-border/80 bg-white text-sage-dark shadow-md transition hover:border-sage/30 hover:bg-cream hover:shadow-lg"
        aria-expanded={open}
        aria-label="Open month navigator"
      >
        <CalendarIcon className="size-[1.35rem]" />
      </button>

      {open && (
        <div
          className="absolute right-0 top-12 w-[13.25rem] rounded-xl border border-border bg-white p-3 shadow-xl"
          role="dialog"
          aria-label={monthLabel(viewMonth)}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              className="flex size-7 items-center justify-center rounded-lg text-muted hover:bg-warm disabled:opacity-25"
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="font-serif text-sm font-medium text-sage-dark">
              {monthLabel(viewMonth)}
            </span>
            <button
              type="button"
              onClick={goNext}
              className="flex size-7 items-center justify-center rounded-lg text-muted hover:bg-warm"
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center">
            {WEEKDAY_LABELS.map((d, i) => (
              <span
                key={`${d}-${i}`}
                className="py-0.5 text-[10px] font-medium text-muted"
              >
                {d}
              </span>
            ))}
            {days.map((day) => {
              const inMonth = isSameMonth(day, viewMonth)
              const today = isToday(day)
              const key = dateKey(day)

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`flex h-7 w-full items-center justify-center rounded-full text-[11px] transition ${
                    !inMonth
                      ? 'text-muted/30'
                      : today
                        ? 'bg-terracotta font-medium text-white'
                        : 'text-ink hover:bg-sage/12'
                  }`}
                >
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </aside>
  )
}
