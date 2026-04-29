export type DayOfWeek = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi'

export const DAYS: DayOfWeek[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

export const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00',
]

export type PeriodType = 'annuel' | 'semestre' | 'trimestre'

export type ConstraintPriority = 'obligatoire' | 'souhaitee'

export type ConstraintType =
  | 'prof_indisponible'
  | 'prof_max_consecutif'
  | 'classe_indisponible'
  | 'infrastructure_max_simultane'
  | 'prof_infrastructure_interdite'
  | 'classe_infrastructure_requise'
  | 'personnalisee'

// ─── Availability ───────────────────────────────────────────────────────────

export interface AvailabilitySlot {
  day: DayOfWeek
  startTime: string
  endTime: string
}

// ─── Infrastructure ──────────────────────────────────────────────────────────

export interface Infrastructure {
  id: string
  name: string
  type: string
  capacity: number
  availability: AvailabilitySlot[]
}

// ─── Teacher ─────────────────────────────────────────────────────────────────

export interface Teacher {
  id: string
  name: string
  weeklyHours: number
  availability: AvailabilitySlot[]
}

// ─── Class ───────────────────────────────────────────────────────────────────

export interface SchoolClass {
  id: string
  name: string
  level: string
  studentCount: number
  periodType: PeriodType
  activePeriods: number[]  // [1], [2], [1,2], [1,2,3] etc.
  weeklyHours: number
}

// ─── Constraint ──────────────────────────────────────────────────────────────

export interface Constraint {
  id: string
  type: ConstraintType
  label: string
  priority: ConstraintPriority
  params: Record<string, unknown>
}

// ─── Schedule Entry ──────────────────────────────────────────────────────────

export interface ScheduleEntry {
  id: string
  teacherId: string
  classId: string
  infrastructureId: string
  day: DayOfWeek
  startTime: string
  endTime: string
  period?: number
}

// ─── Violation ───────────────────────────────────────────────────────────────

export interface ConstraintViolation {
  constraintId: string
  constraintLabel: string
  priority: ConstraintPriority
  message: string
  affectedEntryIds: string[]
}
