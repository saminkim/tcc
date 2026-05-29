import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  isAfter,
  isBefore,
  startOfDay,
} from 'date-fns'
import type { CustomEvent, RecurrenceRule } from '../types'
import { dateKey, parseDateKey } from './calendar'

export interface Occurrence {
  eventId: string
  title: string
  dateKey: string
  startTime: string
  endTime: string
  color?: string
  isRecurring: boolean
}

function nextOccurrence(date: Date, rule: RecurrenceRule): Date | null {
  const { freq, interval } = rule
  if (freq === 'none') return null
  switch (freq) {
    case 'daily':
      return addDays(date, interval)
    case 'weekly':
      return addWeeks(date, interval)
    case 'monthly':
      return addMonths(date, interval)
    case 'yearly':
      return addYears(date, interval)
    default:
      return null
  }
}

export function expandCustomEvent(
  event: CustomEvent,
  rangeStart: Date,
  rangeEnd: Date
): Occurrence[] {
  const occurrences: Occurrence[] = []
  const rule = event.recurrence
  let current = startOfDay(parseDateKey(event.date))
  const until = rule.until ? startOfDay(parseDateKey(rule.until)) : null
  let generated = 0
  const maxIterations = 500

  for (let i = 0; i < maxIterations; i++) {
    if (isBefore(current, rangeStart) && rule.freq !== 'none') {
      const next = nextOccurrence(current, rule)
      if (!next) break
      current = next
      continue
    }
    if (isAfter(current, rangeEnd)) break
    if (until && isAfter(current, until)) break
    if (rule.count != null && generated >= rule.count) break

    if (!isBefore(current, rangeStart) && !isAfter(current, rangeEnd)) {
      occurrences.push({
        eventId: event.id,
        title: event.title,
        dateKey: dateKey(current),
        startTime: event.startTime,
        endTime: event.endTime,
        color: event.color,
        isRecurring: rule.freq !== 'none',
      })
      generated++
    }

    if (rule.freq === 'none') break
    const next = nextOccurrence(current, rule)
    if (!next) break
    current = next
  }

  return occurrences
}

export function expandCustomEventsInRange(
  events: CustomEvent[],
  rangeStart: Date,
  rangeEnd: Date
): Occurrence[] {
  return events.flatMap((event) =>
    expandCustomEvent(event, rangeStart, rangeEnd)
  )
}

export function newEventId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
