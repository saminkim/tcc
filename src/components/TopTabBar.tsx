import type { PersonRoles, Role } from '../types'
import {
  getVisibleRolesForPerson,
  isSocRole,
  ROLE_LABELS,
  ROTA_TAB_ROLES,
  SOC_TAB_ROLES,
} from '../types'

interface TopTabBarProps {
  activeRole: Role
  onRoleChange: (role: Role) => void
  selectedPerson: string
  personRoles: Record<string, PersonRoles>
  embedded?: boolean
}

function RoleTab({
  role,
  active,
  onSelect,
}: {
  role: Role
  active: boolean
  onSelect: () => void
}) {
  const soc = isSocRole(role)
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`min-h-[2.25rem] shrink-0 touch-manipulation rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3.5 sm:py-2 sm:text-sm ${
        active
          ? soc
            ? 'bg-sage/20 text-sage-dark ring-1 ring-sage/25'
            : 'bg-sage text-white shadow-sm'
          : soc
            ? 'bg-cream/80 text-muted/90 active:bg-warm'
            : 'text-muted active:bg-warm sm:hover:bg-warm sm:hover:text-ink'
      }`}
      aria-current={active ? 'page' : undefined}
    >
      {ROLE_LABELS[role]}
    </button>
  )
}

export function TopTabBar({
  activeRole,
  onRoleChange,
  selectedPerson,
  personRoles,
  embedded = false,
}: TopTabBarProps) {
  const visible = getVisibleRolesForPerson(selectedPerson, personRoles)
  const rotaTabs = ROTA_TAB_ROLES.filter((role) => visible.includes(role))
  const socTabs = SOC_TAB_ROLES.filter((role) => visible.includes(role))
  const allTabs = [...rotaTabs, ...socTabs]

  return (
    <nav
      className={
        embedded
          ? 'flex min-w-0 flex-1 items-center'
          : 'safe-area-pt fixed left-0 right-0 top-[2.75rem] z-40 border-b border-border/80 bg-white/90 px-2 pb-2 shadow-sm backdrop-blur-md'
      }
      aria-label="Role tabs"
    >
      {/* Mobile: single horizontal scroll for all role tabs */}
      <div className="touch-pan-x flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-thin sm:hidden">
        {allTabs.map((role) => (
          <RoleTab
            key={role}
            role={role}
            active={activeRole === role}
            onSelect={() => onRoleChange(role)}
          />
        ))}
      </div>

      {/* Desktop: rota scroll + soc group on the right */}
      <div className="hidden min-w-0 flex-1 items-center gap-2 sm:flex">
        <div className="touch-pan-x flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-thin">
          {rotaTabs.map((role) => (
            <RoleTab
              key={role}
              role={role}
              active={activeRole === role}
              onSelect={() => onRoleChange(role)}
            />
          ))}
        </div>
        {socTabs.length > 0 && (
          <div className="flex shrink-0 gap-1 border-l border-border/80 pl-2">
            {socTabs.map((role) => (
              <RoleTab
                key={role}
                role={role}
                active={activeRole === role}
                onSelect={() => onRoleChange(role)}
              />
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
