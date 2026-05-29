import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isSunday,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import type { Role } from '../types'
import { isSocRole } from '../types'

export const WEEK_STARTS_ON = 1 as const // Monday

export const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

export function dateKey(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

export function monthId(month: Date): string {
  return format(month, 'yyyy-MM')
}

export function parseDateKey(key: string): Date {
  const [y, m, day] = key.split('-').map(Number)
  return new Date(y, m - 1, day)
}

export function getMonthDays(month: Date): Date[] {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: WEEK_STARTS_ON })
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: WEEK_STARTS_ON })
  return eachDayOfInterval({ start, end })
}

export function getDaysInMonthOnly(month: Date): Date[] {
  return eachDayOfInterval({
    start: startOfMonth(month),
    end: endOfMonth(month),
  })
}

/** Current month and future months only */
export function getFutureMonths(from = new Date(), count = 24): Date[] {
  const start = startOfMonth(from)
  return Array.from({ length: count }, (_, i) => addMonths(start, i))
}

export function isSundayInMonth(day: Date, month: Date): boolean {
  return isSunday(day) && isSameMonth(day, month)
}

export function getSundaysInMonth(month: Date): Date[] {
  return getMonthDays(month).filter(
    (d) => isSunday(d) && isSameMonth(d, month)
  )
}

export function isFirstSundayInMonth(day: Date, month: Date): boolean {
  if (!isSundayInMonth(day, month)) return false
  const firstSunday = getSundaysInMonth(month)[0]
  return firstSunday ? dateKey(day) === dateKey(firstSunday) : false
}

/** Meals skips the first Sunday of each month. M-Soc/W-Soc use all in-month days. */
export function isSchedulableDay(
  day: Date,
  month: Date,
  role?: Role | string
): boolean {
  if (!isSameMonth(day, month)) return false
  if (role === 'MSoc' || role === 'WSoc') return true
  if (!isSunday(day)) return false
  if (role === 'Meals' && isFirstSundayInMonth(day, month)) return false
  return true
}

/** @deprecated use isSchedulableDay */
export function isSchedulableSunday(
  day: Date,
  month: Date,
  role?: string
): boolean {
  return isSchedulableDay(day, month, role)
}

export function getSchedulableDaysInMonth(month: Date, role?: Role | string): Date[] {
  if (role === 'MSoc' || role === 'WSoc') {
    return getDaysInMonthOnly(month)
  }
  return getSundaysInMonth(month).filter((d) =>
    isSchedulableDay(d, month, role)
  )
}

export function getSchedulableSundaysInMonth(month: Date, role?: string): Date[] {
  return getSchedulableDaysInMonth(month, role)
}

export function getAllFutureSchedulableDays(
  monthCount = 24,
  role?: Role | string
): Date[] {
  return getFutureMonths(new Date(), monthCount).flatMap((m) =>
    getSchedulableDaysInMonth(m, role)
  )
}

export function getAllFutureSundays(monthCount = 24, role?: string): Date[] {
  return getAllFutureSchedulableDays(monthCount, role)
}

export function monthLabel(month: Date): string {
  return format(month, 'MMMM yyyy')
}

export function isPersonAvailable(
  availability: Record<string, Record<string, boolean>>,
  person: string,
  key: string
): boolean {
  return availability[person]?.[key] === true
}

export function isFullCalendarRole(role?: Role | string): boolean {
  return role === 'MSoc' || role === 'WSoc'
}

export { isSocRole }
