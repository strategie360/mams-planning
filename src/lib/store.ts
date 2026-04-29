'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Infrastructure,
  Teacher,
  SchoolClass,
  Constraint,
  ScheduleEntry,
} from './types'

interface AppState {
  // Data
  infrastructures: Infrastructure[]
  teachers: Teacher[]
  classes: SchoolClass[]
  constraints: Constraint[]
  schedule: ScheduleEntry[]

  // Infrastructure actions
  addInfrastructure: (infra: Infrastructure) => void
  updateInfrastructure: (infra: Infrastructure) => void
  deleteInfrastructure: (id: string) => void

  // Teacher actions
  addTeacher: (teacher: Teacher) => void
  updateTeacher: (teacher: Teacher) => void
  deleteTeacher: (id: string) => void

  // Class actions
  addClass: (cls: SchoolClass) => void
  updateClass: (cls: SchoolClass) => void
  deleteClass: (id: string) => void

  // Constraint actions
  addConstraint: (constraint: Constraint) => void
  updateConstraint: (constraint: Constraint) => void
  deleteConstraint: (id: string) => void

  // Schedule actions
  addEntry: (entry: ScheduleEntry) => void
  updateEntry: (entry: ScheduleEntry) => void
  deleteEntry: (id: string) => void
  clearSchedule: () => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      infrastructures: [],
      teachers: [],
      classes: [],
      constraints: [],
      schedule: [],

      addInfrastructure: (infra) =>
        set((s) => ({ infrastructures: [...s.infrastructures, infra] })),
      updateInfrastructure: (infra) =>
        set((s) => ({
          infrastructures: s.infrastructures.map((i) => (i.id === infra.id ? infra : i)),
        })),
      deleteInfrastructure: (id) =>
        set((s) => ({ infrastructures: s.infrastructures.filter((i) => i.id !== id) })),

      addTeacher: (teacher) =>
        set((s) => ({ teachers: [...s.teachers, teacher] })),
      updateTeacher: (teacher) =>
        set((s) => ({
          teachers: s.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
        })),
      deleteTeacher: (id) =>
        set((s) => ({ teachers: s.teachers.filter((t) => t.id !== id) })),

      addClass: (cls) =>
        set((s) => ({ classes: [...s.classes, cls] })),
      updateClass: (cls) =>
        set((s) => ({
          classes: s.classes.map((c) => (c.id === cls.id ? cls : c)),
        })),
      deleteClass: (id) =>
        set((s) => ({ classes: s.classes.filter((c) => c.id !== id) })),

      addConstraint: (constraint) =>
        set((s) => ({ constraints: [...s.constraints, constraint] })),
      updateConstraint: (constraint) =>
        set((s) => ({
          constraints: s.constraints.map((c) => (c.id === constraint.id ? constraint : c)),
        })),
      deleteConstraint: (id) =>
        set((s) => ({ constraints: s.constraints.filter((c) => c.id !== id) })),

      addEntry: (entry) =>
        set((s) => ({ schedule: [...s.schedule, entry] })),
      updateEntry: (entry) =>
        set((s) => ({
          schedule: s.schedule.map((e) => (e.id === entry.id ? entry : e)),
        })),
      deleteEntry: (id) =>
        set((s) => ({ schedule: s.schedule.filter((e) => e.id !== id) })),
      clearSchedule: () => set({ schedule: [] }),
    }),
    { name: 'eps-planning-store' }
  )
)
