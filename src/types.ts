export const ROLES = [
  'Preaching',
  'Leading',
  'Music',
  'Kids',
  'Meals',
  'MSoc',
  'WSoc',
] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  Preaching: 'Preach',
  Leading: 'Lead',
  Music: 'Music',
  Kids: 'Kids',
  Meals: 'Meals',
  MSoc: 'M-Soc',
  WSoc: 'W-Soc',
}

export const ROLE_COLORS: Record<Role, string> = {
  Preaching: '#b85c38',
  Leading: '#3d5248',
  Music: '#5c7a6a',
  Kids: '#9a7b2e',
  Meals: '#6b4540',
  MSoc: '#b8cfc0',
  WSoc: '#d4c8e4',
}

export const ROTA_TAB_ROLES = [
  'Preaching',
  'Leading',
  'Music',
  'Kids',
  'Meals',
] as const satisfies readonly Role[]

export const SOC_TAB_ROLES = ['MSoc', 'WSoc'] as const satisfies readonly Role[]

export const CUSTOM_EVENT_COLOR = '#2a6b8a'

export const MEALS_SLOTS = 3

export const PEOPLE = [
  'Sam Foulds',
  'Su-Ann Foulds',
  'Sam Kim',
  'Julia Kim',
  'Jonjoe Edwards',
  'Rachel Edwards',
  'Lydia Howard',
  'Dave Fraser',
  'Megan Fraser',
  'Chris Murray',
  'Emma Murray',
  'Naomi Lander',
  'George Lander',
  'Fatima',
  'Ali',
  'Alexi Andriopoulos',
] as const

export type PersonName = (typeof PEOPLE)[number]

export type PersonRoles = Record<Role, boolean>

export type PersonAvailability = Record<string, boolean>

export type SingleRoleAssignments = Record<string, string>
export type MealsRoleAssignments = Record<string, string[]>

export type Assignments = {
  Preaching: SingleRoleAssignments
  Leading: SingleRoleAssignments
  Music: SingleRoleAssignments
  Kids: SingleRoleAssignments
  Meals: MealsRoleAssignments
  MSoc: SingleRoleAssignments
  WSoc: SingleRoleAssignments
}

export type AssignmentHistoryAction = 'assigned' | 'removed'

export interface AssignmentHistoryEntry {
  id: string
  timestamp: string
  person: string
  role: Role
  dateKey: string
  slot?: number
  action: AssignmentHistoryAction
}

export type RecurrenceFreq = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface RecurrenceRule {
  freq: RecurrenceFreq
  interval: number
  until?: string
  count?: number
}

export interface CustomEvent {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  recurrence: RecurrenceRule
  color?: string
}

export interface AppState {
  personRoles: Record<string, PersonRoles>
  availability: Record<string, PersonAvailability>
  assignments: Assignments
  assignmentHistory: AssignmentHistoryEntry[]
  customEvents: CustomEvent[]
}

export type AppPage = 'global' | 'availability' | 'scheduling'

/** Bottom navigation pages (home/global is via TCC header only). */
export type NavPage = 'availability' | 'scheduling'

/** Sunday rota auto-assign priority (highest first). M-Soc/W-Soc are excluded. */
export const ROTA_HIERARCHY = [
  'Preaching',
  'Leading',
  'Music',
  'Kids',
  'Meals',
] as const

export type RotaHierarchyRole = (typeof ROTA_HIERARCHY)[number]

export function isMealsRole(role: Role): role is 'Meals' {
  return role === 'Meals'
}

export function isSocRole(role: Role): role is 'MSoc' | 'WSoc' {
  return role === 'MSoc' || role === 'WSoc'
}

export function isRotaHierarchyRole(role: Role): role is RotaHierarchyRole {
  return (ROTA_HIERARCHY as readonly Role[]).includes(role)
}

export function getVisibleRolesForPerson(
  person: string,
  personRoles: Record<string, PersonRoles>
): Role[] {
  const caps = personRoles[person]
  if (!caps) return [...ROLES]
  return ROLES.filter((role) => caps[role])
}

export const DEFAULT_RECURRENCE: RecurrenceRule = {
  freq: 'none',
  interval: 1,
}
