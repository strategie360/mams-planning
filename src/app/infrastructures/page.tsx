'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { Infrastructure, AvailabilitySlot } from '@/lib/types'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { AvailabilityEditor } from '@/components/AvailabilityEditor'
import { Plus, Pencil, Trash2, Building2, Clock } from 'lucide-react'
import { nanoid } from 'nanoid'

const INFRA_TYPES = ['Gymnase', 'Terrain extérieur', 'Piscine', 'Salle de sport', 'Dojo', 'Piste d\'athlétisme', 'Autre']

function InfraForm({ initial, onSave, onCancel }: {
  initial?: Infrastructure
  onSave: (i: Infrastructure) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [type, setType] = useState(initial?.type ?? INFRA_TYPES[0])
  const [capacity, setCapacity] = useState(initial?.capacity ?? 30)
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(initial?.availability ?? [])

  const save = () => {
    if (!name.trim()) return
    onSave({ id: initial?.id ?? nanoid(), name: name.trim(), type, capacity, availability })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Nom *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex: Gymnase A"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            {INFRA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Capacité (élèves)</label>
          <input
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            min={1}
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

export default function InfrastructuresPage() {
  const { infrastructures, addInfrastructure, updateInfrastructure, deleteInfrastructure } = useStore()
  const [modal, setModal] = useState<'add' | Infrastructure | null>(null)

  const handleSave = (infra: Infrastructure) => {
    if (modal === 'add') addInfrastructure(infra)
    else updateInfrastructure(infra)
    setModal(null)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Infrastructures</h1>
          <p className="text-slate-500 mt-0.5 text-sm">Gymnases, terrains et salles disponibles</p>
        </div>
        <Button variant="primary" onClick={() => setModal('add')}>
          <Plus size={16} /> Ajouter
        </Button>
      </div>

      {infrastructures.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <Building2 size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Aucune infrastructure</p>
            <p className="text-slate-400 text-sm mt-1">Ajoutez vos gymnases, terrains et salles.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {infrastructures.map((infra) => (
            <Card key={infra.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">{infra.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{infra.type} · {infra.capacity} élèves max.</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setModal(infra)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteInfrastructure(infra.id)}>
                      <Trash2 size={14} className="text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardBody>
                {infra.availability.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Disponible en permanence</p>
                ) : (
                  <div className="space-y-1">
                    {infra.availability.map((slot, i) => (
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
          ))}
        </div>
      )}

      <Modal
        title={modal === 'add' ? 'Nouvelle infrastructure' : `Modifier — ${typeof modal === 'object' && modal !== null ? modal.name : ''}`}
        open={modal !== null}
        onClose={() => setModal(null)}
      >
        <InfraForm
          initial={modal !== 'add' && modal !== null ? modal : undefined}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      </Modal>
    </div>
  )
}
