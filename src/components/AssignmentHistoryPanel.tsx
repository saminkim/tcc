import { format, parseISO } from 'date-fns'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { AssignmentHistoryEntry } from '../types'
import { PEOPLE, ROLE_LABELS } from '../types'
import { parseDateKey } from '../utils/calendar'

interface AssignmentHistoryPanelProps {
  history: AssignmentHistoryEntry[]
  embedded?: boolean
  mobileSheetAboveNav?: boolean
}

function HistoryIcon({ className }: { className?: string }) {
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
      <path d="M12 8v4l3 2" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  )
}

function formatHistoryDate(dateKey: string): string {
  return format(parseDateKey(dateKey), 'd MMM yyyy')
}

function formatHistoryTimestamp(iso: string): string {
  return format(parseISO(iso), 'd MMM yyyy, HH:mm')
}

export function AssignmentHistoryPanel({
  history,
  embedded = false,
  mobileSheetAboveNav = false,
}: AssignmentHistoryPanelProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLElement>(null)

  const byPerson = useMemo(() => {
    const map = new Map<string, AssignmentHistoryEntry[]>()
    for (const name of PEOPLE) {
      map.set(name, [])
    }
    for (const entry of history) {
      const list = map.get(entry.person) ?? []
      list.unshift(entry)
      map.set(entry.person, list)
    }
    return map
  }, [history])

  const peopleWithHistory = useMemo(
    () => PEOPLE.filter((name) => (byPerson.get(name)?.length ?? 0) > 0),
    [byPerson]
  )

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

  const containerClass = embedded
    ? 'relative'
    : 'fixed right-[max(1rem,env(safe-area-inset-right))] top-[calc(7.75rem+env(safe-area-inset-top,0px))] z-30'

  const mobileSheetBottom = mobileSheetAboveNav
    ? 'max-sm:bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))]'
    : 'max-sm:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]'

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-ink/20"
          aria-label="Close assignment history"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        ref={containerRef}
        className={containerClass}
        aria-label="Assignment history"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex size-11 touch-manipulation items-center justify-center rounded-full border border-border/80 bg-white text-sage-dark shadow-md transition active:scale-95 sm:size-10 sm:hover:border-sage/30 sm:hover:bg-cream sm:hover:shadow-lg"
          aria-expanded={open}
          aria-label="Open assignment history"
        >
          <HistoryIcon className="size-[1.35rem]" />
        </button>

        {open && (
          <div
            className={`absolute right-0 top-14 z-30 max-h-[min(24rem,60dvh)] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-white p-3 shadow-xl scrollbar-thin sm:top-12 max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:w-auto max-sm:max-h-[min(28rem,55dvh)] ${mobileSheetBottom}`}
            role="dialog"
            aria-label="Assignment history by person"
          >
            <p className="mb-2 font-serif text-sm font-medium text-sage-dark">
              Assignment history
            </p>

            {peopleWithHistory.length === 0 ? (
              <p className="text-xs text-muted">No assignment changes recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {peopleWithHistory.map((person) => {
                  const entries = byPerson.get(person) ?? []
                  return (
                    <li key={person}>
                      <p className="text-xs font-medium text-ink">{person}</p>
                      <ul className="mt-1 space-y-1 border-l-2 border-sage/20 pl-2">
                        {entries.map((entry) => (
                          <li key={entry.id} className="text-[11px] leading-snug text-muted">
                            <span
                              className={
                                entry.action === 'assigned'
                                  ? 'text-sage-dark'
                                  : 'text-muted'
                              }
                            >
                              {entry.action === 'assigned' ? 'Assigned' : 'Removed'}
                            </span>
                            {' · '}
                            {ROLE_LABELS[entry.role]}
                            {entry.slot != null ? ` #${entry.slot + 1}` : ''}
                            {' · '}
                            {formatHistoryDate(entry.dateKey)}
                            <span className="block text-[10px] text-muted/70">
                              {formatHistoryTimestamp(entry.timestamp)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </aside>
    </>
  )
}
