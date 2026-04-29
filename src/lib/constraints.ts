import type {
  ScheduleEntry,
  Constraint,
  ConstraintViolation,
  Infrastructure,
  Teacher,
} from './types'

export function checkConstraints(
  schedule: ScheduleEntry[],
  constraints: Constraint[],
  infrastructures: Infrastructure[],
  teachers: Teacher[],
): ConstraintViolation[] {
  const violations: ConstraintViolation[] = []

  for (const constraint of constraints) {
    const p = constraint.params

    switch (constraint.type) {
      case 'prof_indisponible': {
        const { teacherId, day, startTime, endTime } = p as {
          teacherId: string; day: string; startTime: string; endTime: string
        }
        const teacher = teachers.find((t) => t.id === teacherId)
        const affected = schedule.filter(
          (e) =>
            e.teacherId === teacherId &&
            e.day === day &&
            timesOverlap(e.startTime, e.endTime, startTime, endTime),
        )
        if (affected.length > 0) {
          violations.push({
            constraintId: constraint.id,
            constraintLabel: constraint.label,
            priority: constraint.priority,
            message: `${teacher?.name ?? teacherId} est indisponible ${day} de ${startTime} à ${endTime}`,
            affectedEntryIds: affected.map((e) => e.id),
          })
        }
        break
      }

      case 'infrastructure_max_simultane': {
        const { infrastructureId, max } = p as { infrastructureId: string; max: number }
        const infra = infrastructures.find((i) => i.id === infrastructureId)
        const bySlot = groupByTimeSlot(schedule.filter((e) => e.infrastructureId === infrastructureId))
        for (const [slot, entries] of Object.entries(bySlot)) {
          if (entries.length > max) {
            violations.push({
              constraintId: constraint.id,
              constraintLabel: constraint.label,
              priority: constraint.priority,
              message: `${infra?.name ?? infrastructureId} dépasse ${max} groupe(s) simultané(s) sur ${slot}`,
              affectedEntryIds: entries.map((e) => e.id),
            })
          }
        }
        break
      }

      case 'prof_max_consecutif': {
        const { teacherId, maxHours } = p as { teacherId: string; maxHours: number }
        const teacher = teachers.find((t) => t.id === teacherId)
        const teacherEntries = schedule
          .filter((e) => e.teacherId === teacherId)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))

        // group by day then check consecutive
        const byDay: Record<string, ScheduleEntry[]> = {}
        for (const e of teacherEntries) {
          byDay[e.day] = [...(byDay[e.day] ?? []), e]
        }
        for (const [day, entries] of Object.entries(byDay)) {
          const sorted = entries.sort((a, b) => a.startTime.localeCompare(b.startTime))
          let consec = 0
          let start = sorted[0]?.startTime
          const affected: string[] = []
          for (const e of sorted) {
            consec += hoursBetween(e.startTime, e.endTime)
            affected.push(e.id)
            if (consec > maxHours) {
              violations.push({
                constraintId: constraint.id,
                constraintLabel: constraint.label,
                priority: constraint.priority,
                message: `${teacher?.name ?? teacherId} dépasse ${maxHours}h consécutives le ${day} (depuis ${start})`,
                affectedEntryIds: [...affected],
              })
              break
            }
          }
        }
        break
      }

      case 'prof_infrastructure_interdite': {
        const { teacherId, infrastructureId } = p as { teacherId: string; infrastructureId: string }
        const teacher = teachers.find((t) => t.id === teacherId)
        const infra = infrastructures.find((i) => i.id === infrastructureId)
        const affected = schedule.filter(
          (e) => e.teacherId === teacherId && e.infrastructureId === infrastructureId,
        )
        if (affected.length > 0) {
          violations.push({
            constraintId: constraint.id,
            constraintLabel: constraint.label,
            priority: constraint.priority,
            message: `${teacher?.name ?? teacherId} ne peut pas utiliser ${infra?.name ?? infrastructureId}`,
            affectedEntryIds: affected.map((e) => e.id),
          })
        }
        break
      }

      case 'classe_indisponible': {
        const { classId, day, startTime, endTime } = p as {
          classId: string; day: string; startTime: string; endTime: string
        }
        const affected = schedule.filter(
          (e) =>
            e.classId === classId &&
            e.day === day &&
            timesOverlap(e.startTime, e.endTime, startTime, endTime),
        )
        if (affected.length > 0) {
          violations.push({
            constraintId: constraint.id,
            constraintLabel: constraint.label,
            priority: constraint.priority,
            message: `Classe indisponible ${day} de ${startTime} à ${endTime}`,
            affectedEntryIds: affected.map((e) => e.id),
          })
        }
        break
      }

      case 'classe_infrastructure_requise': {
        const { classId, infrastructureId } = p as { classId: string; infrastructureId: string }
        const infra = infrastructures.find((i) => i.id === infrastructureId)
        const affected = schedule.filter(
          (e) => e.classId === classId && e.infrastructureId !== infrastructureId,
        )
        if (affected.length > 0) {
          violations.push({
            constraintId: constraint.id,
            constraintLabel: constraint.label,
            priority: constraint.priority,
            message: `Cette classe doit utiliser uniquement ${infra?.name ?? infrastructureId}`,
            affectedEntryIds: affected.map((e) => e.id),
          })
        }
        break
      }
    }
  }

  return violations
}

function timesOverlap(
  aStart: string, aEnd: string,
  bStart: string, bEnd: string,
): boolean {
  return aStart < bEnd && aEnd > bStart
}

function hoursBetween(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  return (eh * 60 + em - (sh * 60 + sm)) / 60
}

function groupByTimeSlot(entries: ScheduleEntry[]): Record<string, ScheduleEntry[]> {
  const groups: Record<string, ScheduleEntry[]> = {}
  for (const e of entries) {
    const key = `${e.day}-${e.startTime}-${e.endTime}`
    groups[key] = [...(groups[key] ?? []), e]
  }
  return groups
}
