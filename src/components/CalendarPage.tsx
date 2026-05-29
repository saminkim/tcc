import { useState } from 'react'
import type { Assignments, Role } from '../types'
import { CalendarScrollView } from './CalendarScrollView'
import { FloatingExportIcs } from './FloatingExportIcs'
import { TopTabBar } from './TopTabBar'

interface CalendarPageProps {
  assignments: Assignments
}

export function CalendarPage({ assignments }: CalendarPageProps) {
  const [activeRole, setActiveRole] = useState<Role>('Preaching')

  return (
    <div className="relative h-dvh overflow-hidden pb-24">
      <TopTabBar activeRole={activeRole} onRoleChange={setActiveRole} />
      <CalendarScrollView
        role={activeRole}
        assignments={assignments}
        mode="view"
      />
      <FloatingExportIcs role={activeRole} assignments={assignments} />
    </div>
  )
}
