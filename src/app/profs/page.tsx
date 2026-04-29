'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { Teacher, AvailabilitySlot } from '@/lib/types'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { AvailabilityEditor } from '@/components/AvailabilityEditor'
import { Plus, Pencil, Trash2, Users, Clock } from 'lucide-react'
import { nanoid } from 'nanoid'

function TeacherForm({ initial, onSave, onCancel }: {
  initial?: Teacher
  onSave: (t: Teacher) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [weeklyHours, setWeeklyHours] = useState(initial?.weeklyHours ?? 18)
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(initial?.availability ?? [])

  const save = () => {
    if (!name.trim()) return
    onSave({ id: initial?.id ?? nanoid(), name: name.trim(), weeklyHours, availability })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex: Sophie Martin"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Heures hebdomadaires</label>
          <input
            type="number"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            min={1}
            max={40}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <hr className="border-slate-100" />
      <AvailabilityEditor slots={availability} onChange={setAvailability} />

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        <Button variant="primary" onClick={save} disabled={!name.trim()}>Enregistrer</Button>
      </div>
    </div>
  )
}

export default function ProfsPage() {
  const { teachers, schedule, addTeacher, updateTeacher, deleteTeacher } = useStore()
  const [modal, setModal] = useState<'add' | Teacher | null>(null)

  const hoursAssigned = (teacherId: string) =>
    schedule.filter((e) => e.teacherId === teacherId).length

  const handleSave = (t: Teacher) => {
    if (modal === 'add') addTeacher(t)
    else updateTeacher(t)
    setModal(null)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Professeurs</h1>
          <p className="text-slate-500 mt-0.5 text-sm">Volume horaire et disponibilités de chaque enseignant</p>
        </div>
        <Button variant="primary" onClick={() => setModal('add')}>
          <Plus size={16} /> Ajouter
        </Button>
      </div>

      {teachers.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <Users size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Aucun professeur</p>
            <p className="text-slate-400 text-sm mt-1">Ajoutez les enseignants EPS.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teachers.map((teacher) => {
            const assigned = hoursAssigned(teacher.id)
            const pct = Math.min(100, Math.round((assigned / teacher.weeklyHours) * 100))
            return (
              <Card key={teacher.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">{teacher.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{teacher.weeklyHours}h / semaine</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setModal(teacher)}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteTeacher(teacher.id)}>
                        <Trash2 size={14} className="text-red-400" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{assigned} créneau(x) planifié(s)</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${pct > 100 ? 'bg-red-500' : 'bg-blue-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {teacher.availability.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Disponible en permanence</p>
                  ) : (
                    <div className="space-y-1">
                      {teacher.availability.map((slot, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                          <Clock size={12} className="text-slate-400" />
                          <span className="capitalize">{slot.day}</span>
                          <span>{slot.startTime} – {slot.endTime}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        title={modal === 'add' ? 'Nouveau professeur' : `Modifier — ${typeof modal === 'object' && modal !== null ? modal.name : ''}`}
        open={modal !== null}
        onClose={() => setModal(null)}
      >
        <TeacherForm
          initial={modal !== 'add' && modal !== null ? modal : undefined}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      </Modal>
    </div>
  )
}
