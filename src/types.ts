export const ROLES = ['Preaching', 'Leading', 'Music', 'Kids', 'Meals'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  Preaching: 'Preach',
  Leading: 'Lead',
  Music: 'Music',
  Kids: 'Kids',
  Meals: 'Meals',
}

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

export type Assignments = Record<Role, Record<string, string>>

export interface AppState {
  personRoles: Record<string, PersonRoles>
  availability: Record<string, PersonAvailability>
  assignments: Assignments
}

export type AppPage = 'calendar' | 'availability' | 'scheduling'
