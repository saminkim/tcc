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

export function getAllFutureSundays(monthCount = 24): Date[] {
  return getFutureMonths(new Date(), monthCount).flatMap(getSundaysInMonth)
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
