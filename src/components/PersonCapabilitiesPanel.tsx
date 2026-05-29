import { useEffect, useRef, useState } from 'react'
import type { PersonRoles, Role } from '../types'
import { PEOPLE, ROLE_LABELS, ROLES } from '../types'

interface PersonCapabilitiesPanelProps {
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
  embedded?: boolean
  mobileSheetAboveNav?: boolean
}

function PersonIcon({ className }: { className?: string }) {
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
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" />
    </svg>
  )
}

export function PersonCapabilitiesPanel({
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
  embedded = false,
  mobileSheetAboveNav = false,
}: PersonCapabilitiesPanelProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLElement>(null)
  const roles = personRoles[selectedPerson] ?? ({} as PersonRoles)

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
    ? 'relative z-30'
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
          aria-label="Close person panel"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        ref={containerRef}
        className={containerClass}
        aria-label="Person and role capabilities"
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`flex size-11 touch-manipulation items-center justify-center rounded-full border bg-white text-sage-dark shadow-md transition active:scale-95 sm:size-10 ${
            open
              ? 'border-sage/40 bg-cream'
              : 'border-border/80 active:bg-cream sm:hover:border-sage/30 sm:hover:bg-cream'
          }`}
          aria-expanded={open}
          aria-label="Person and role capabilities"
        >
          <PersonIcon className="size-[1.35rem]" />
        </button>

        {open && (
          <div
            className={`absolute right-0 top-14 z-30 w-[min(26rem,calc(100vw-2rem))] rounded-xl border border-border bg-white p-4 shadow-xl sm:top-12 max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:w-auto ${mobileSheetBottom}`}
            role="dialog"
            aria-label="Role capabilities"
          >
            <label
              htmlFor="floating-person-select"
              className="mb-1.5 block text-xs font-medium text-muted"
            >
              Who are you?
            </label>
            <select
              id="floating-person-select"
              value={selectedPerson}
              onChange={(e) => onPersonChange(e.target.value)}
              className="mb-4 w-full rounded-xl border border-border bg-cream px-3 py-2.5 text-base outline-none focus:border-sage sm:text-sm"
            >
              {PEOPLE.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <p className="mb-3 text-xs font-medium text-muted">Role capabilities</p>
            <div className="grid grid-cols-4 gap-x-2 gap-y-3 rounded-xl border border-border bg-cream/50 p-3 sm:grid-cols-7 sm:gap-3">
              {ROLES.map((role) => (
                <label
                  key={role}
                  className="flex min-h-[3.25rem] touch-manipulation flex-col items-center justify-center gap-1.5 sm:min-h-0 sm:gap-2"
                  title={ROLE_LABELS[role]}
                >
                  <span className="text-center text-[10px] font-medium leading-tight text-muted sm:text-xs">
                    {ROLE_LABELS[role]}
                  </span>
                  <input
                    type="checkbox"
                    checked={roles[role] ?? false}
                    onChange={(e) =>
                      onSetPersonRole(selectedPerson, role, e.target.checked)
                    }
                    className="size-5 rounded accent-sage"
                    aria-label={`${selectedPerson} — ${ROLE_LABELS[role]}`}
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
