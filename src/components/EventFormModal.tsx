import { useEffect, useRef, useState } from 'react'
import type { CustomEvent, RecurrenceFreq, RecurrenceRule } from '../types'
import { CUSTOM_EVENT_COLOR, DEFAULT_RECURRENCE } from '../types'
import { newEventId } from '../utils/recurrence'

interface EventFormModalProps {
  open: boolean
  initialDate?: string
  event?: CustomEvent | null
  onSave: (event: CustomEvent) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

const FREQ_OPTIONS: { value: RecurrenceFreq; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

function emptyForm(date: string): CustomEvent {
  return {
    id: newEventId(),
    title: '',
    date,
    startTime: '10:00',
    endTime: '11:00',
    recurrence: { ...DEFAULT_RECURRENCE },
    color: CUSTOM_EVENT_COLOR,
  }
}

export function EventFormModal({
  open,
  initialDate,
  event,
  onSave,
  onDelete,
  onClose,
}: EventFormModalProps) {
  const [form, setForm] = useState<CustomEvent>(() =>
    emptyForm(initialDate ?? new Date().toISOString().slice(0, 10))
  )
  const [endType, setEndType] = useState<'never' | 'until' | 'count'>('never')
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    if (event) {
      setForm(event)
      if (event.recurrence.count != null) setEndType('count')
      else if (event.recurrence.until) setEndType('until')
      else setEndType('never')
    } else {
      setForm(emptyForm(initialDate ?? new Date().toISOString().slice(0, 10)))
      setEndType('never')
    }
  }, [open, event, initialDate])

  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  const recurrence = form.recurrence

  function setRecurrence(patch: Partial<RecurrenceRule>) {
    setForm((f) => ({
      ...f,
      recurrence: { ...f.recurrence, ...patch },
    }))
  }

  function handleEndTypeChange(type: 'never' | 'until' | 'count') {
    setEndType(type)
    if (type === 'never') {
      setRecurrence({ until: undefined, count: undefined })
    } else if (type === 'until') {
      setRecurrence({ count: undefined, until: form.date })
    } else {
      setRecurrence({ until: undefined, count: 10 })
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    onSave({ ...form, title: form.title.trim() })
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Close event form"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-border bg-white p-5 shadow-xl scrollbar-thin sm:rounded-2xl"
      >
        <h2 id="event-form-title" className="font-serif text-xl font-medium text-sage-dark">
          {event ? 'Edit event' : 'New event'}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="event-title" className="mb-1 block text-xs font-medium text-muted">
              Title
            </label>
            <input
              id="event-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
              placeholder="Event name"
              required
            />
          </div>

          <div>
            <label htmlFor="event-date" className="mb-1 block text-xs font-medium text-muted">
              Date
            </label>
            <input
              id="event-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="event-start" className="mb-1 block text-xs font-medium text-muted">
                Start time
              </label>
              <input
                id="event-start"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
                required
              />
            </div>
            <div>
              <label htmlFor="event-end" className="mb-1 block text-xs font-medium text-muted">
                End time
              </label>
              <input
                id="event-end"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-repeat" className="mb-1 block text-xs font-medium text-muted">
              Repeat
            </label>
            <select
              id="event-repeat"
              value={recurrence.freq}
              onChange={(e) =>
                setRecurrence({
                  freq: e.target.value as RecurrenceFreq,
                  interval: recurrence.interval || 1,
                })
              }
              className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
            >
              {FREQ_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {recurrence.freq !== 'none' && (
            <>
              <div>
                <label htmlFor="event-interval" className="mb-1 block text-xs font-medium text-muted">
                  Repeat every
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="event-interval"
                    type="number"
                    min={1}
                    max={99}
                    value={recurrence.interval}
                    onChange={(e) =>
                      setRecurrence({ interval: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="w-20 rounded-xl border border-border bg-cream px-3 py-2.5 outline-none focus:border-sage"
                  />
                  <span className="text-sm text-muted">
                    {recurrence.freq === 'daily' && 'day(s)'}
                    {recurrence.freq === 'weekly' && 'week(s)'}
                    {recurrence.freq === 'monthly' && 'month(s)'}
                    {recurrence.freq === 'yearly' && 'year(s)'}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-muted">Ends</p>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="end-type"
                      checked={endType === 'never'}
                      onChange={() => handleEndTypeChange('never')}
                      className="accent-sage"
                    />
                    Never
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="end-type"
                      checked={endType === 'until'}
                      onChange={() => handleEndTypeChange('until')}
                      className="accent-sage"
                    />
                    On date
                    {endType === 'until' && (
                      <input
                        type="date"
                        value={recurrence.until ?? form.date}
                        onChange={(e) => setRecurrence({ until: e.target.value })}
                        className="rounded-lg border border-border px-2 py-1 text-sm"
                      />
                    )}
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="end-type"
                      checked={endType === 'count'}
                      onChange={() => handleEndTypeChange('count')}
                      className="accent-sage"
                    />
                    After
                    {endType === 'count' && (
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={recurrence.count ?? 10}
                        onChange={(e) =>
                          setRecurrence({ count: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-16 rounded-lg border border-border px-2 py-1 text-sm"
                      />
                    )}
                    occurrences
                  </label>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-2 pt-2">
            {event && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(event.id)
                  onClose()
                }}
                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted hover:bg-warm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-white hover:bg-sage-dark"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
