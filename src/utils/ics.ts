import { format } from 'date-fns'
import type { Assignments, Role } from '../types'
import { isMealsRole, ROLE_LABELS, ROLES } from '../types'
import { parseDateKey } from './calendar'
import { getMealsSlots } from './meals'

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

function formatIcsDate(d: Date): string {
  return format(d, "yyyyMMdd'T'100000")
}

function appendEvent(
  lines: string[],
  key: string,
  role: Role,
  person: string,
  slot?: number
): void {
  const label = ROLE_LABELS[role]
  const start = parseDateKey(key)
  const uid =
    slot != null
      ? `${key}-${role}-${slot}@tcc-schedule`
      : `${key}-${role}@tcc-schedule`
  const slotLabel = slot != null ? ` (${slot + 1})` : ''
  lines.push(
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${format(new Date(), "yyyyMMdd'T'HHmmss'Z'")}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(start)}`,
    `SUMMARY:${escapeIcs(`${label}: ${person}${slotLabel}`)}`,
    `DESCRIPTION:${escapeIcs(`Sunday ${label}${slotLabel} — ${person}`)}`,
    'END:VEVENT'
  )
}

export function exportRoleToIcs(
  role: Role,
  roleMap: Assignments[Role]
): string {
  const label = ROLE_LABELS[role]
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TCC Sunday Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:TCC ${label} Rota`,
  ]

  if (isMealsRole(role)) {
    const mealsMap = roleMap as Record<string, string[]>
    for (const key of Object.keys(mealsMap)) {
      getMealsSlots(mealsMap, key).forEach((person, slot) => {
        if (person) appendEvent(lines, key, role, person, slot)
      })
    }
  } else {
    for (const [key, person] of Object.entries(roleMap as Record<string, string>)) {
      if (person) appendEvent(lines, key, role, person)
    }
  }

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function exportAssignmentsToIcs(assignments: Assignments): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TCC Sunday Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:TCC Sunday Schedule',
  ]

  for (const role of ROLES) {
    const roleMap = assignments[role] ?? {}
    if (isMealsRole(role)) {
      const mealsMap = roleMap as Record<string, string[]>
      for (const key of Object.keys(mealsMap)) {
        getMealsSlots(mealsMap, key).forEach((person, slot) => {
          if (person) appendEvent(lines, key, role, person, slot)
        })
      }
    } else {
      for (const [key, person] of Object.entries(roleMap as Record<string, string>)) {
        if (person) appendEvent(lines, key, role, person)
      }
    }
  }

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadIcs(content: string, filename = 'tcc-sunday-schedule.ics'): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function parseIcsFile(text: string): Partial<Assignments> {
  const result: Partial<Assignments> = {
    Preaching: {},
    Leading: {},
    Music: {},
    Kids: {},
    Meals: {},
    MSoc: {},
    WSoc: {},
  }

  const events = text.split('BEGIN:VEVENT')
  for (const block of events.slice(1)) {
    const summary = block.match(/SUMMARY:([^\r\n]+)/)?.[1]?.replace(/\\n/g, '\n').replace(/\\,/g, ',')
    const dtstart = block.match(/DTSTART(?:;VALUE=DATE)?:(\d{8})/)?.[1]
    if (!summary || !dtstart) continue

    const y = dtstart.slice(0, 4)
    const m = dtstart.slice(4, 6)
    const d = dtstart.slice(6, 8)
    const key = `${y}-${m}-${d}`

    for (const role of ROLES) {
      const rolePrefix = `${ROLE_LABELS[role]}:`
      if (summary.startsWith(rolePrefix)) {
        const rest = summary.slice(rolePrefix.length).trim()
        const slotMatch = rest.match(/^(.+?) \((\d+)\)$/)
        const person = slotMatch ? slotMatch[1] : rest
        const slot = slotMatch ? Number(slotMatch[2]) - 1 : 0
        if (isMealsRole(role) && result.Meals) {
          const slots = getMealsSlots(result.Meals, key)
          slots[slot] = person
          result.Meals[key] = slots
        } else if (result[role]) {
          ;(result[role] as Record<string, string>)[key] = person
        }
        break
      }
      if (summary.startsWith(`${role}:`)) {
        const person = summary.slice(role.length + 1).trim()
        if (!isMealsRole(role) && result[role]) {
          ;(result[role] as Record<string, string>)[key] = person
        }
        break
      }
    }
  }

  return result
}
