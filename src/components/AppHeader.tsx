import type { AppPage, NavPage, PersonRoles, Role } from '../types'
import { TopTabBar } from './TopTabBar'

const HEADER_NAV: { id: NavPage; label: string; shortLabel: string }[] = [
  { id: 'availability', label: 'Availability', shortLabel: 'Avail.' },
  { id: 'scheduling', label: 'Scheduling', shortLabel: 'Schedule' },
]

interface AppHeaderProps {
  onHome: () => void
  activePage: AppPage
  onNavChange: (page: NavPage) => void
  activeRole: Role
  onRoleChange: (role: Role) => void
  selectedPerson: string
  personRoles: Record<string, PersonRoles>
}

export function AppHeader({
  onHome,
  activePage,
  onNavChange,
  activeRole,
  onRoleChange,
  selectedPerson,
  personRoles,
}: AppHeaderProps) {
  const isHome = activePage === 'global'

  return (
    <header className="safe-area-pt safe-area-px fab-gutter fixed top-0 left-0 right-0 z-50 border-b border-border/80 bg-white/95 backdrop-blur-md">
      <div className="flex min-h-[2.75rem] items-center gap-1.5 pb-2 pt-0.5 sm:gap-2">
        <button
          type="button"
          onClick={onHome}
          className={`shrink-0 touch-manipulation font-serif text-lg font-semibold tracking-wide transition sm:text-xl ${
            isHome ? 'text-terracotta' : 'text-sage-dark hover:text-terracotta'
          }`}
          aria-label="TCC home calendar"
          aria-current={isHome ? 'page' : undefined}
        >
          TCC
        </button>

        {isHome ? (
          <nav
            className="touch-pan-x flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-thin"
            aria-label="Main navigation"
          >
            {HEADER_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavChange(item.id)}
                className="min-h-[2.25rem] shrink-0 touch-manipulation rounded-full px-2.5 py-1.5 text-xs font-medium text-muted transition active:bg-warm sm:px-4 sm:py-2 sm:text-sm"
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        ) : (
          <TopTabBar
            activeRole={activeRole}
            onRoleChange={onRoleChange}
            selectedPerson={selectedPerson}
            personRoles={personRoles}
            embedded
          />
        )}
      </div>
    </header>
  )
}
