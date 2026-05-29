import type { Role } from '../types'
import { ROLE_LABELS, ROLES } from '../types'

interface TopTabBarProps {
  activeRole: Role
  onRoleChange: (role: Role) => void
}

export function TopTabBar({ activeRole, onRoleChange }: TopTabBarProps) {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-40 border-b border-border/80 bg-white/90 px-2 py-2 shadow-sm backdrop-blur-md"
      aria-label="Role tabs"
    >
      <div className="mx-auto flex max-w-4xl gap-1 overflow-x-auto scrollbar-thin">
        {ROLES.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => onRoleChange(role)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              activeRole === role
                ? 'bg-sage text-white shadow-sm'
                : 'text-muted hover:bg-warm hover:text-ink'
            }`}
            aria-current={activeRole === role ? 'page' : undefined}
          >
            {ROLE_LABELS[role]}
          </button>
        ))}
      </div>
    </nav>
  )
}
