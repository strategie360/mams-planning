'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { Constraint, ConstraintType, ConstraintPriority, Teacher, SchoolClass, Infrastructure } from '@/lib/types'
import { DAYS, TIME_SLOTS } from '@/lib/types'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Plus, Trash2, AlertCircle, AlertTriangle } from 'lucide-react'
import { nanoid } from 'nanoid'

const CONSTRAINT_DEFS: { type: ConstraintType; label: string; description: string }[] = [
  {
    type: 'prof_indisponible',
    label: 'Professeur indisponible',
    description: 'Un prof ne peut pas être planifié sur un créneau donné',
  },
  {
    type: 'prof_max_consecutif',
    label: 'Heures consécutives max (prof)',
    description: 'Limite le nombre d\'heures consécutives d\'un prof sur une journée',
  },
  {
    type: 'prof_infrastructure_interdite',
    label: 'Infrastructure interdite (prof)',
    description: 'Un prof ne peut pas utiliser une infrastructure spécifique',
  },
  {
    type: 'classe_indisponible',
    label: 'Classe indisponible',
    description: 'Une classe ne peut pas avoir EPS sur un créneau donné',
  },
  {
    type: 'classe_infrastructure_requise',
    label: 'Infrastructure requise (classe)',
    description: 'Une classe doit toujours utiliser une infrastructure spécifique',
  },
  {
    type: 'infrastructure_max_simultane',
    label: 'Groupes simultanés max (infrastructure)',
    description: 'Limite le nombre de groupes simultanés dans une infrastructure',
  },
]

function ConstraintParamsForm({
  type,
  params,
  onChange,
}: {
  type: ConstraintType
  params: Record<string, unknown>
  onChange: (p: Record<string, unknown>) => void
}) {
  const { teachers, classes, infrastructures } = useStore()
  const set = (key: string, val: unknown) => onChange({ ...params, [key]: val })

  switch (type) {
    case 'prof_indisponible':
      return (
        <div className="space-y-3">
          <Field label="Professeur">
            <select value={params.teacherId as string ?? ''} onChange={(e) => set('teacherId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Jour">
            <select value={params.day as string ?? 'lundi'} onChange={(e) => set('day', e.target.value)} className="input">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="De">
              <select value={params.startTime as string ?? '08:00'} onChange={(e) => set('startTime', e.target.value)} className="input">
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="À">
              <select value={params.endTime as string ?? '09:00'} onChange={(e) => set('endTime', e.target.value)} className="input">
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>
        </div>
      )

    case 'prof_max_consecutif':
      return (
        <div className="space-y-3">
          <Field label="Professeur">
            <select value={params.teacherId as string ?? ''} onChange={(e) => set('teacherId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Heures consécutives maximum">
            <input type="number" min={1} max={8} value={params.maxHours as number ?? 3}
              onChange={(e) => set('maxHours', Number(e.target.value))} className="input" />
          </Field>
        </div>
      )

    case 'prof_infrastructure_interdite':
      return (
        <div className="space-y-3">
          <Field label="Professeur">
            <select value={params.teacherId as string ?? ''} onChange={(e) => set('teacherId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Infrastructure interdite">
            <select value={params.infrastructureId as string ?? ''} onChange={(e) => set('infrastructureId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {infrastructures.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </Field>
        </div>
      )

    case 'classe_indisponible':
      return (
        <div className="space-y-3">
          <Field label="Classe">
            <select value={params.classId as string ?? ''} onChange={(e) => set('classId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.level} {c.name}</option>)}
            </select>
          </Field>
          <Field label="Jour">
            <select value={params.day as string ?? 'lundi'} onChange={(e) => set('day', e.target.value)} className="input">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="De">
              <select value={params.startTime as string ?? '08:00'} onChange={(e) => set('startTime', e.target.value)} className="input">
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="À">
              <select value={params.endTime as string ?? '09:00'} onChange={(e) => set('endTime', e.target.value)} className="input">
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>
        </div>
      )

    case 'classe_infrastructure_requise':
      return (
        <div className="space-y-3">
          <Field label="Classe">
            <select value={params.classId as string ?? ''} onChange={(e) => set('classId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.level} {c.name}</option>)}
            </select>
          </Field>
          <Field label="Infrastructure requise">
            <select value={params.infrastructureId as string ?? ''} onChange={(e) => set('infrastructureId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {infrastructures.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </Field>
        </div>
      )

    case 'infrastructure_max_simultane':
      return (
        <div className="space-y-3">
          <Field label="Infrastructure">
            <select value={params.infrastructureId as string ?? ''} onChange={(e) => set('infrastructureId', e.target.value)} className="input">
              <option value="">— choisir —</option>
              {infrastructures.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </Field>
          <Field label="Groupes simultanés maximum">
            <input type="number" min={1} max={10} value={params.max as number ?? 2}
              onChange={(e) => set('max', Number(e.target.value))} className="input" />
          </Field>
        </div>
      )

    default:
      return null
  }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  )
}

function ConstraintForm({ onSave, onCancel }: {
  onSave: (c: Constraint) => void
  onCancel: () => void
}) {
  const [type, setType] = useState<ConstraintType>('prof_indisponible')
  const [priority, setPriority] = useState<ConstraintPriority>('obligatoire')
  const [params, setParams] = useState<Record<string, unknown>>({})
  const [label, setLabel] = useState('')

  const def = CONSTRAINT_DEFS.find((d) => d.type === type)!

  const save = () => {
    onSave({
      id: nanoid(),
      type,
      label: label.trim() || def.label,
      priority,
      params,
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Type de contrainte</label>
        <div className="space-y-1.5">
          {CONSTRAINT_DEFS.map((d) => (
            <button
              key={d.type}
              onClick={() => { setType(d.type); setParams({}) }}
              className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                type === d.type ? 'bg-blue-50 border-blue-300 text-blue-800' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <p className="text-sm font-medium">{d.label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{d.description}</p>
            </button>
          ))}
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Priorité</label>
        <div className="flex gap-2">
          {(['obligatoire', 'souhaitee'] as ConstraintPriority[]).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                priority === p
                  ? p === 'obligatoire' ? 'bg-red-600 text-white border-red-600' : 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {p === 'obligatoire' ? 'Obligatoire' : 'Souhaitée'}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {priority === 'obligatoire' ? 'Bloquante — violation affichée en rouge' : 'Non bloquante — violation affichée en orange'}
        </p>
      </div>

      <hr className="border-slate-100" />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Label personnalisé (optionnel)</label>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={def.label}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <hr className="border-slate-100" />

      <div className="[&_.input]:w-full [&_.input]:border [&_.input]:border-slate-200 [&_.input]:rounded-lg [&_.input]:px-3 [&_.input]:py-2 [&_.input]:text-sm">
        <p className="text-sm font-medium text-slate-700 mb-2">Paramètres</p>
        <ConstraintParamsForm type={type} params={params} onChange={setParams} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        <Button variant="primary" onClick={save}>Ajouter la contrainte</Button>
      </div>
    </div>
  )
}

interface StoreSnapshot {
  teachers: Teacher[]
  classes: SchoolClass[]
  infrastructures: Infrastructure[]
}

function constraintSummary(c: Constraint, { teachers, classes, infrastructures }: StoreSnapshot): string {
  const p = c.params
  const teacher = teachers.find((t) => t.id === p.teacherId)?.name
  const cls = classes.find((cl) => cl.id === p.classId)
  const clsLabel = cls ? `${cls.level} ${cls.name}` : undefined
  const infra = infrastructures.find((i) => i.id === p.infrastructureId)?.name

  switch (c.type) {
    case 'prof_indisponible':
      return `${teacher ?? '?'} indisponible ${p.day} ${p.startTime}–${p.endTime}`
    case 'prof_max_consecutif':
      return `${teacher ?? '?'} : max ${p.maxHours}h consécutives`
    case 'prof_infrastructure_interdite':
      return `${teacher ?? '?'} ✗ ${infra ?? '?'}`
    case 'classe_indisponible':
      return `${clsLabel ?? '?'} indisponible ${p.day} ${p.startTime}–${p.endTime}`
    case 'classe_infrastructure_requise':
      return `${clsLabel ?? '?'} → ${infra ?? '?'} seulement`
    case 'infrastructure_max_simultane':
      return `${infra ?? '?'} : max ${p.max} groupe(s) simultané(s)`
    default:
      return c.label
  }
}

export default function ContraintesPage() {
  const store = useStore()
  const { constraints, addConstraint, deleteConstraint } = store
  const [modal, setModal] = useState(false)

  const hardConstraints = constraints.filter((c) => c.priority === 'obligatoire')
  const softConstraints = constraints.filter((c) => c.priority === 'souhaitee')

  const Section = ({ title, items, color }: {
    title: string
    items: Constraint[]
    color: 'red' | 'amber'
  }) => (
    items.length > 0 ? (
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">{title}</h2>
        <div className="space-y-2">
          {items.map((c) => (
            <Card key={c.id}>
              <CardBody className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  {color === 'red'
                    ? <AlertCircle size={16} className="text-red-400 shrink-0" />
                    : <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
                  <div>
                    <p className="text-sm font-medium text-slate-800">{c.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{constraintSummary(c, store)}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteConstraint(c.id)}>
                  <Trash2 size={14} className="text-red-400" />
                </Button>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    ) : null
  )

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contraintes</h1>
          <p className="text-slate-500 mt-0.5 text-sm">Règles vérifiées en temps réel sur l&apos;emploi du temps</p>
        </div>
        <Button variant="primary" onClick={() => setModal(true)}>
          <Plus size={16} /> Ajouter une contrainte
        </Button>
      </div>

      {constraints.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <AlertCircle size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Aucune contrainte définie</p>
            <p className="text-slate-400 text-sm mt-1">Les contraintes sont vérifiées en temps réel lors de la planification.</p>
          </CardBody>
        </Card>
      ) : (
        <>
          <Section title="Contraintes obligatoires" items={hardConstraints} color="red" />
          <Section title="Contraintes souhaitées" items={softConstraints} color="amber" />
        </>
      )}

      <Modal
        title="Nouvelle contrainte"
        open={modal}
        onClose={() => setModal(false)}
        width="max-w-xl"
      >
        <ConstraintForm
          onSave={(c) => { addConstraint(c); setModal(false) }}
          onCancel={() => setModal(false)}
        />
      </Modal>
    </div>
  )
}
