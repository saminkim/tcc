import { format } from 'date-fns'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Role } from '../types'
import { ROLE_LABELS } from '../types'
import { getFutureMonths, monthId } from '../utils/calendar'

const DEFAULT_MONTH_COUNT = 3

function defaultSelectedMonths(months: Date[]): Set<string> {
  return new Set(
    months.slice(0, DEFAULT_MONTH_COUNT).map((m) => monthId(m))
  )
}

interface AssignButtonProps {
  role: Role
  onAssign: (months: Date[]) => void
}

function VerticalDotsIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="19" r="1.75" />
    </svg>
  )
}

export function AssignButton({ role, onAssign }: AssignButtonProps) {
  const futureMonths = useMemo(() => getFutureMonths(new Date()), [])
  const [selectedMonths, setSelectedMonths] = useState<Set<string>>(() =>
    defaultSelectedMonths(futureMonths)
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const label = ROLE_LABELS[role]
  const assignHint =
    role === 'MSoc'
      ? 'Picks one date per month with the most people available'
      : role === 'WSoc'
        ? 'Assigns across all days in selected months'
        : null
  const selectedCount = futureMonths.filter((m) =>
    selectedMonths.has(monthId(m))
  ).length

  useEffect(() => {
    if (!menuOpen) return
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [menuOpen])

  function toggleMonth(id: string) {
    setSelectedMonths((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAll() {
    setSelectedMonths(new Set(futureMonths.map((m) => monthId(m))))
  }

  function getSelectedMonthDates(): Date[] {
    return futureMonths.filter((m) => selectedMonths.has(monthId(m)))
  }

  function handleAssign() {
    const months = getSelectedMonthDates()
    if (months.length === 0) return
    onAssign(months)
  }

  return (
    <div ref={containerRef} className="pointer-events-auto relative mx-auto w-full max-w-md">
      {menuOpen && (
        <div
          className="absolute bottom-full right-0 z-50 mb-2 max-h-64 w-56 overflow-y-auto rounded-xl border border-border bg-white p-3 shadow-xl scrollbar-thin"
          role="menu"
          aria-label="Choose months to assign"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-muted">Months to assign</p>
            <button
              type="button"
              onClick={selectAll}
              className="text-[10px] font-medium text-sage-dark hover:underline"
            >
              Select all
            </button>
          </div>
          <ul className="space-y-1">
            {futureMonths.map((month) => {
              const id = monthId(month)
              return (
                <li key={id}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-cream">
                    <input
                      type="checkbox"
                      checked={selectedMonths.has(id)}
                      onChange={() => toggleMonth(id)}
                      className="size-4 rounded accent-sage"
                    />
                    <span className="text-sm text-ink">
                      {format(month, 'MMMM yyyy')}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="flex overflow-hidden rounded-xl shadow-lg">
        <button
          type="button"
          onClick={handleAssign}
          disabled={selectedCount === 0}
          className="flex-1 touch-manipulation bg-terracotta py-3.5 font-medium text-white transition active:scale-[0.99] disabled:opacity-50 sm:py-3 sm:hover:bg-terracotta/90"
        >
          <span className="block">
            Assign {label}
            {selectedCount < futureMonths.length && (
              <span className="ml-1 text-sm font-normal opacity-90">
                ({selectedCount} mo)
              </span>
            )}
          </span>
          {assignHint && (
            <span className="mt-0.5 block text-[10px] font-normal leading-tight opacity-90">
              {assignHint}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex min-w-[3rem] touch-manipulation items-center justify-center border-l border-white/25 bg-terracotta px-3.5 text-white transition active:bg-terracotta/80 sm:hover:bg-terracotta/90"
          aria-expanded={menuOpen}
          aria-label="Choose months to assign"
        >
          <VerticalDotsIcon />
        </button>
      </div>
    </div>
  )
}
