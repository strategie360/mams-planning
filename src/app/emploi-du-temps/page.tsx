'use client'

import { useState, useMemo } from 'react'
import { useStore } from '@/lib/store'
import { checkConstraints } from '@/lib/constraints'
import type { ScheduleEntry, DayOfWeek } from '@/lib/types'
import { DAYS, TIME_SLOTS } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { AlertCircle, AlertTriangle, Plus, X, Trash2 } from 'lucide-react'
import { nanoid } from 'nanoid'

type ViewMode = 'semaine' | 'prof' | 'classe'

function EntryCard({ entry, violations, onClick }: {
  entry: ScheduleEntry
  violations: string[]
  onClick: () => void
}) {
  const { teachers, classes, infrastructures } = useStore()
  const teacher = teachers.find((t) => t.id === entry.teacherId)
  const cls = classes.find((c) => c.id === entry.classId)
  const infra = infrastructures.find((i) => i.id === entry.infrastructureId)

  const hasHard = violations.some((v) => v.startsWith('obligatoire:'))
  const hasSoft = violations.some((v) => v.startsWith('souhaitee:'))

  return (
    <div
      onClick={onClick}
      className={`rounded-lg px-2 py-1.5 text-xs cursor-pointer border transition-colors hover:opacity-90 ${
        hasHard
          ? 'bg-red-50 border-red-300 text-red-800'
          : hasSoft
            ? 'bg-amber-50 border-amber-300 text-amber-800'
            : 'bg-blue-50 border-blue-200 text-blue-800'
      }`}
    >
      <p className="font-semibold truncate">{teacher?.name ?? '—'}</p>
      <p className="truncate opacity-80">{cls ? `${cls.level} ${cls.name}` : '—'}</p>
      <p className="truncate opacity-60">{infra?.name ?? '—'}</p>
      {(hasHard || hasSoft) && (
        hasHard
          ? <AlertCircle size={10} className="mt-0.5 text-red-500" />
          : <AlertTriangle size={10} className="mt-0.5 text-amber-500" />
      )}
    </div>
  )
}

function EntryForm({ day, startTime, initial, onSave, onCancel }: {
  day: DayOfWeek
  startTime: string
  initial?: ScheduleEntry
  onSave: (e: ScheduleEntry) => void
  onCancel: () => void
}) {
  const { teachers, classes, infrastructures } = useStore()

  const nextHour = TIME_SLOTS[Math.min(TIME_SLOTS.indexOf(startTime) + 1, TIME_SLOTS.length - 1)]

  const [teacherId, setTeacherId] = useState(initial?.teacherId ?? '')
  const [classId, setClassId] = useState(initial?.classId ?? '')
  const [infrastructureId, setInfrastructureId] = useState(initial?.infrastructureId ?? '')
  const [entryDay, setEntryDay] = useState<DayOfWeek>(initial?.day ?? day)
  const [entryStart, setEntryStart] = useState(initial?.startTime ?? startTime)
  const [entryEnd, setEntryEnd] = useState(initial?.endTime ?? nextHour)
  const [period, setPeriod] = useState(initial?.period ?? 1)

  const selectedClass = classes.find((c) => c.id === classId)

  const save = () => {
    if (!teacherId || !classId || !infrastructureId) return
    onSave({
      id: initial?.id ?? nanoid(),
      teacherId, classId, infrastructureId,
      day: entryDay, startTime: entryStart, endTime: entryEnd,
      period: selectedClass?.periodType !== 'annuel' ? period : undefined,
    })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Professeur *</label>
          <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="">— choisir —</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Classe *</label>
          <select value={classId} onChange={(e) => setClassId(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="">— choisir —</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.level} {c.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Infrastructure *</label>
          <select value={infrastructureId} onChange={(e) => setInfrastructureId(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="">— choisir —</option>
            {infrastructures.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Jour</label>
          <select value={entryDay} onChange={(e) => setEntryDay(e.target.value as DayOfWeek)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          {selectedClass?.periodType !== 'annuel' && (
            <>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {selectedClass?.periodType === 'semestre' ? 'Semestre' : 'Trimestre'}
              </label>
              <select value={period} onChange={(e) => setPeriod(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                {(selectedClass?.activePeriods ?? [1]).map((p) => (
                  <option key={p} value={p}>Période {p}</option>
                ))}
              </select>
            </>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Début</label>
          <select value={entryStart} onChange={(e) => setEntryStart(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Fin</label>
          <select value={entryEnd} onChange={(e) => setEntryEnd(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        <Button variant="primary" onClick={save} disabled={!teacherId || !classId || !infrastructureId}>
          {initial ? 'Modifier' : 'Ajouter'}
        </Button>
      </div>
    </div>
  )
}

export default function EmploiDuTempsPage() {
  const store = useStore()
  const { schedule, addEntry, updateEntry, deleteEntry, constraints, infrastructures, teachers, classes } = store

  const violations = useMemo(
    () => checkConstraints(schedule, constraints, infrastructures, teachers),
    [schedule, constraints, infrastructures, teachers],
  )

  const violationsByEntry = useMemo(() => {
    const map: Record<string, string[]> = {}
    for (const v of violations) {
      for (const id of v.affectedEntryIds) {
        map[id] = [...(map[id] ?? []), `${v.priority}:${v.constraintLabel}`]
      }
    }
    return map
  }, [violations])

  const [viewMode] = useState<ViewMode>('semaine')
  const [filterTeacher, setFilterTeacher] = useState('')
  const [filterClass, setFilterClass] = useState('')

  const [modal, setModal] = useState<{ day: DayOfWeek; startTime: string; entry?: ScheduleEntry } | null>(null)

  const displayedEntries = useMemo(() =>
    schedule.filter((e) => {
      if (filterTeacher && e.teacherId !== filterTeacher) return false
      if (filterClass && e.classId !== filterClass) return false
      return true
    }),
    [schedule, filterTeacher, filterClass],
  )

  const entriesAt = (day: DayOfWeek, start: string) =>
    displayedEntries.filter((e) => e.day === day && e.startTime === start)

  const handleSave = (entry: ScheduleEntry) => {
    if (modal?.entry) updateEntry(entry)
    else addEntry(entry)
    setModal(null)
  }

  const hardCount = violations.filter((v) => v.priority === 'obligatoire').length
  const softCount = violations.filter((v) => v.priority === 'souhaitee').length

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Emploi du temps</h1>
          <div className="flex gap-2 mt-1.5">
            {hardCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                <AlertCircle size={10} /> {hardCount} violation{hardCount > 1 ? 's' : ''} obligatoire{hardCount > 1 ? 's' : ''}
              </span>
            )}
            {softCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                <AlertTriangle size={10} /> {softCount} souhait{softCount > 1 ? 's' : ''} non respecté{softCount > 1 ? 's' : ''}
              </span>
            )}
            {hardCount === 0 && softCount === 0 && schedule.length > 0 && (
              <span className="text-xs text-green-600 font-medium">Toutes les contraintes respectées</span>
            )}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <select value={filterTeacher} onChange={(e) => setFilterTeacher(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm">
            <option value="">Tous les profs</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm">
            <option value="">Toutes les classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.level} {c.name}</option>)}
          </select>
          {schedule.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => { if (confirm('Effacer tout l\'emploi du temps ?')) store.clearSchedule() }}>
              <Trash2 size={14} /> Effacer tout
            </Button>
          )}
        </div>
      </div>

      {/* Violations panel */}
      {violations.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Violations détectées</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {violations.map((v, i) => (
              <div key={i} className={`flex items-center gap-2 text-xs ${v.priority === 'obligatoire' ? 'text-red-700' : 'text-amber-700'}`}>
                {v.priority === 'obligatoire' ? <AlertCircle size={12} /> : <AlertTriangle size={12} />}
                <span className="font-medium">{v.constraintLabel} :</span>
                <span>{v.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="w-16 text-left px-3 py-2.5 text-xs font-medium text-slate-400">Heure</th>
              {DAYS.map((day) => (
                <th key={day} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-700 capitalize">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.slice(0, -1).map((time) => (
              <tr key={time} className="border-b border-slate-50 hover:bg-slate-50/50">
                <td className="px-3 py-2 text-xs text-slate-400 font-mono align-top pt-2.5">{time}</td>
                {DAYS.map((day) => {
                  const entries = entriesAt(day, time)
                  return (
                    <td key={day} className="px-2 py-1.5 align-top min-w-[120px]">
                      <div className="space-y-1">
                        {entries.map((entry) => (
                          <EntryCard
                            key={entry.id}
                            entry={entry}
                            violations={violationsByEntry[entry.id] ?? []}
                            onClick={() => setModal({ day, startTime: time, entry })}
                          />
                        ))}
                        <button
                          onClick={() => setModal({ day, startTime: time })}
                          className="w-full flex items-center justify-center py-1 rounded-lg border border-dashed border-slate-200 text-slate-300 hover:border-blue-300 hover:text-blue-400 transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal
          title={modal.entry ? 'Modifier le créneau' : `Nouveau créneau — ${modal.day} ${modal.startTime}`}
          open={true}
          onClose={() => setModal(null)}
        >
          <div className="space-y-4">
            {modal.entry && (
              <div className="flex justify-end">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => { deleteEntry(modal.entry!.id); setModal(null) }}
                >
                  <Trash2 size={14} /> Supprimer ce créneau
                </Button>
              </div>
            )}
            <EntryForm
              day={modal.day}
              startTime={modal.startTime}
              initial={modal.entry}
              onSave={handleSave}
              onCancel={() => setModal(null)}
            />
          </div>
        </Modal>
      )}
    </div>
  )
}
