'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { SchoolClass, PeriodType } from '@/lib/types'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Plus, Pencil, Trash2, GraduationCap } from 'lucide-react'
import { nanoid } from 'nanoid'

const PERIOD_OPTIONS: { value: PeriodType; label: string; count: number }[] = [
  { value: 'annuel', label: 'Annuel', count: 1 },
  { value: 'semestre', label: 'Semestriel', count: 2 },
  { value: 'trimestre', label: 'Trimestriel', count: 3 },
]

const LEVELS = ['6ème', '5ème', '4ème', '3ème', 'Seconde', 'Première', 'Terminale', 'BTS 1', 'BTS 2']

function ClassForm({ initial, onSave, onCancel }: {
  initial?: SchoolClass
  onSave: (c: SchoolClass) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [level, setLevel] = useState(initial?.level ?? LEVELS[0])
  const [studentCount, setStudentCount] = useState(initial?.studentCount ?? 28)
  const [weeklyHours, setWeeklyHours] = useState(initial?.weeklyHours ?? 2)
  const [periodType, setPeriodType] = useState<PeriodType>(initial?.periodType ?? 'annuel')
  const [activePeriods, setActivePeriods] = useState<number[]>(initial?.activePeriods ?? [1])

  const periodOption = PERIOD_OPTIONS.find((p) => p.value === periodType)!

  const togglePeriod = (p: number) =>
    setActivePeriods((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p].sort(),
    )

  const handlePeriodTypeChange = (pt: PeriodType) => {
    setPeriodType(pt)
    const opt = PERIOD_OPTIONS.find((p) => p.value === pt)!
    setActivePeriods(Array.from({ length: opt.count }, (_, i) => i + 1))
  }

  const save = () => {
    if (!name.trim() || activePeriods.length === 0) return
    onSave({ id: initial?.id ?? nanoid(), name: name.trim(), level, studentCount, weeklyHours, periodType, activePeriods })
  }

  const periodLabels: Record<PeriodType, string> = {
    annuel: 'Année',
    semestre: 'Semestre',
    trimestre: 'Trimestre',
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Niveau</label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Groupe / Division *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex: A, B, 1, EPS2..."
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nombre d&apos;élèves</label>
          <input
            type="number"
            value={studentCount}
            onChange={(e) => setStudentCount(Number(e.target.value))}
            min={1}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Heures EPS / semaine</label>
          <input
            type="number"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            min={0.5}
            step={0.5}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Type de période</label>
        <div className="flex gap-2">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handlePeriodTypeChange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                periodType === opt.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {periodType !== 'annuel' && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            {periodLabels[periodType]}s actifs
          </label>
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: periodOption.count }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => togglePeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                  activePeriods.includes(p)
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {periodLabels[periodType]} {p}
              </button>
            ))}
          </div>
          {activePeriods.length === 0 && (
            <p className="text-xs text-red-500 mt-1">Sélectionnez au moins une période</p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        <Button variant="primary" onClick={save} disabled={!name.trim() || activePeriods.length === 0}>
          Enregistrer
        </Button>
      </div>
    </div>
  )
}

const periodBadge: Record<PeriodType, { label: string; color: 'blue' | 'green' | 'violet' }> = {
  annuel: { label: 'Annuel', color: 'blue' },
  semestre: { label: 'Semestriel', color: 'green' },
  trimestre: { label: 'Trimestriel', color: 'violet' },
}

export default function ClassesPage() {
  const { classes, addClass, updateClass, deleteClass } = useStore()
  const [modal, setModal] = useState<'add' | SchoolClass | null>(null)

  const handleSave = (c: SchoolClass) => {
    if (modal === 'add') addClass(c)
    else updateClass(c)
    setModal(null)
  }

  const byLevel = classes.reduce<Record<string, SchoolClass[]>>((acc, cls) => {
    acc[cls.level] = [...(acc[cls.level] ?? []), cls]
    return acc
  }, {})

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Classes</h1>
          <p className="text-slate-500 mt-0.5 text-sm">Répartition par type de période (annuel / semestriel / trimestriel)</p>
        </div>
        <Button variant="primary" onClick={() => setModal('add')}>
          <Plus size={16} /> Ajouter
        </Button>
      </div>

      {classes.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <GraduationCap size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Aucune classe</p>
            <p className="text-slate-400 text-sm mt-1">Ajoutez les classes avec leur type de période.</p>
          </CardBody>
        </Card>
      ) : (
        Object.entries(byLevel).map(([level, levelClasses]) => (
          <div key={level}>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">{level}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {levelClasses.map((cls) => {
                const badge = periodBadge[cls.periodType]
                return (
                  <Card key={cls.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-900">{cls.level} {cls.name}</h3>
                          <div className="flex gap-1.5 mt-1">
                            <Badge label={badge.label} color={badge.color} />
                            {cls.periodType !== 'annuel' && cls.activePeriods.map((p) => (
                              <Badge key={p} label={`P${p}`} color="slate" />
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setModal(cls)}>
                            <Pencil size={14} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deleteClass(cls.id)}>
                            <Trash2 size={14} className="text-red-400" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardBody>
                      <div className="text-xs text-slate-500 space-y-0.5">
                        <p>{cls.studentCount} élèves · {cls.weeklyHours}h EPS/sem.</p>
                      </div>
                    </CardBody>
                  </Card>
                )
              })}
            </div>
          </div>
        ))
      )}

      <Modal
        title={modal === 'add' ? 'Nouvelle classe' : `Modifier — ${typeof modal === 'object' && modal !== null ? `${modal.level} ${modal.name}` : ''}`}
        open={modal !== null}
        onClose={() => setModal(null)}
      >
        <ClassForm
          initial={modal !== 'add' && modal !== null ? modal : undefined}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      </Modal>
    </div>
  )
}
