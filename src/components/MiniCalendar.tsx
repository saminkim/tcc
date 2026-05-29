import {
  addMonths,
  format,
  isBefore,
  isSameMonth,
  isToday,
  startOfMonth,
  subMonths,
} from 'date-fns'
import { useEffect, useRef, useState } from 'react'
import { dateKey, getMonthDays, monthLabel, WEEKDAY_LABELS } from '../utils/calendar'

interface MiniCalendarProps {
  onNavigateToMonth: (month: Date) => void
  /** When true, renders without fixed positioning (for stacking in a side panel). */
  embedded?: boolean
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

export function MiniCalendar({ onNavigateToMonth, embedded = false }: MiniCalendarProps) {
  const [viewMonth, setViewMonth] = useState(() => currentMonthStart)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLElement>(null)
  const days = getMonthDays(viewMonth)
  const canGoPrev = !isSameMonth(viewMonth, currentMonthStart)

  useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
    }
  }, [open])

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

  const containerClass = embedded
    ? 'relative'
    : 'fixed right-[max(1rem,env(safe-area-inset-right))] top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-30'

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-ink/10 sm:hidden"
          aria-label="Close month navigator"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        ref={containerRef}
        className={containerClass}
        aria-label="Month navigator"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex size-11 items-center justify-center rounded-full border border-border/80 bg-white text-sage-dark shadow-md transition hover:border-sage/30 hover:bg-cream hover:shadow-lg active:scale-95 sm:size-10"
          aria-expanded={open}
          aria-label="Open month navigator"
        >
          <CalendarIcon className="size-[1.35rem]" />
        </button>

        {open && (
          <div
            className="absolute right-0 top-14 w-[min(13.25rem,calc(100vw-2rem))] rounded-xl border border-border bg-white p-3 shadow-xl sm:top-12"
            role="dialog"
            aria-label={monthLabel(viewMonth)}
          >
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                onClick={goPrev}
                disabled={!canGoPrev}
                className="flex size-9 items-center justify-center rounded-lg text-lg text-muted hover:bg-warm active:bg-warm disabled:opacity-25 sm:size-7 sm:text-base"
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
                className="flex size-9 items-center justify-center rounded-lg text-lg text-muted hover:bg-warm active:bg-warm sm:size-7 sm:text-base"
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
                    className={`flex h-8 w-full items-center justify-center rounded-full text-[11px] transition active:scale-95 sm:h-7 ${
                      !inMonth
                        ? 'text-muted/30'
                        : today
                          ? 'bg-terracotta font-medium text-white'
                          : 'text-ink hover:bg-sage/12 active:bg-sage/12'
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
    </>
  )
}
