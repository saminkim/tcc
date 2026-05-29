import type { Assignments, Role } from '../types'
import { ROLE_LABELS } from '../types'
import { downloadIcs, exportRoleToIcs } from '../utils/ics'

interface FloatingExportIcsProps {
  role: Role
  assignments: Assignments
}

export function FloatingExportIcs({ role, assignments }: FloatingExportIcsProps) {
  const label = ROLE_LABELS[role]

  function handleExport() {
    const ics = exportRoleToIcs(role, assignments[role] ?? {})
    downloadIcs(ics, `tcc-${label.toLowerCase()}-rota.ics`)
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right))] z-30 rounded-full border border-border bg-white/95 px-3 py-2.5 text-sm font-medium text-sage-dark shadow-lg backdrop-blur-md transition hover:border-sage/40 hover:bg-sage/10 active:scale-[0.98] sm:px-4"
      aria-label={`Export ${label} rota as ICS`}
    >
      <span className="sm:hidden">ICS</span>
      <span className="hidden sm:inline">Export ICS</span>
    </button>
  )
}
