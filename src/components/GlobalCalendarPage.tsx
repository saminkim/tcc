import { useEffect, useMemo, useRef, useState } from 'react'
import type { AppState, CustomEvent, PersonRoles, Role } from '../types'
import { getFutureMonths, monthId } from '../utils/calendar'
import { EventFormModal } from './EventFormModal'
import { FloatingSideTools } from './FloatingSideTools'
import {
  defaultLayerVisibility,
  GlobalMonthCalendar,
  ToggleableRoleLegend,
  type LayerVisibility,
} from './GlobalMonthCalendar'

interface GlobalCalendarPageProps {
  state: AppState
  selectedPerson: string
  onPersonChange: (person: string) => void
  personRoles: Record<string, PersonRoles>
  onSetPersonRole: (person: string, role: Role, enabled: boolean) => void
  onAddEvent: (event: CustomEvent) => void
  onUpdateEvent: (event: CustomEvent) => void
  onDeleteEvent: (id: string) => void
}

export function GlobalCalendarPage({
  state,
  selectedPerson,
  onPersonChange,
  personRoles,
  onSetPersonRole,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}: GlobalCalendarPageProps) {
  const months = useMemo(() => getFutureMonths(new Date()), [])
  const didScrollRef = useRef(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CustomEvent | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const [layerVisibility, setLayerVisibility] = useState<LayerVisibility>(
    defaultLayerVisibility
  )

  useEffect(() => {
    if (didScrollRef.current) return
    didScrollRef.current = true
    document.getElementById(monthId(new Date()))?.scrollIntoView({
      behavior: 'auto',
      block: 'start',
    })
  }, [])

  function navigateToMonth(month: Date) {
    document.getElementById(monthId(month))?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function toggleLayer(layer: keyof LayerVisibility) {
    setLayerVisibility((prev) => ({ ...prev, [layer]: !prev[layer] }))
  }

  function openNewEvent(dateKey?: string) {
    setEditingEvent(null)
    setSelectedDate(dateKey)
    setFormOpen(true)
  }

  function openEditEvent(eventId: string) {
    const event = state.customEvents.find((e) => e.id === eventId)
    if (!event) return
    setEditingEvent(event)
    setSelectedDate(undefined)
    setFormOpen(true)
  }

  function handleSave(event: CustomEvent) {
    if (editingEvent) onUpdateEvent(event)
    else onAddEvent(event)
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <div className="scrollbar-thin safe-area-px header-tab-offset fab-gutter safe-area-pb h-full overflow-y-auto overscroll-contain">
        <div className="pb-2 pt-2">
          <ToggleableRoleLegend
            visibility={layerVisibility}
            onToggle={toggleLayer}
          />
        </div>

        {months.map((month) => (
          <GlobalMonthCalendar
            key={month.toISOString()}
            month={month}
            assignments={state.assignments}
            customEvents={state.customEvents}
            visibleLayers={layerVisibility}
            onDayClick={openNewEvent}
            onEventClick={openEditEvent}
          />
        ))}
      </div>

      <FloatingSideTools
        onNavigateToMonth={navigateToMonth}
        selectedPerson={selectedPerson}
        onPersonChange={onPersonChange}
        personRoles={personRoles}
        onSetPersonRole={onSetPersonRole}
      />

      <button
        type="button"
        onClick={() => openNewEvent()}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-[max(1rem,env(safe-area-inset-left))] z-30 flex size-12 touch-manipulation items-center justify-center rounded-full bg-terracotta text-2xl font-light text-white shadow-lg transition active:scale-95 sm:left-auto sm:right-[max(1rem,env(safe-area-inset-right))] sm:hover:bg-terracotta/90"
        aria-label="Add new event"
      >
        +
      </button>

      <EventFormModal
        open={formOpen}
        initialDate={selectedDate}
        event={editingEvent}
        onSave={handleSave}
        onDelete={onDeleteEvent}
        onClose={() => setFormOpen(false)}
      />
    </div>
  )
}
