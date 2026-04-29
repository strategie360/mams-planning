'use client'

import { DAYS, TIME_SLOTS, type AvailabilitySlot, type DayOfWeek } from '@/lib/types'
import { Button } from './ui/Button'
import { Plus, Trash2 } from 'lucide-react'
import { nanoid } from 'nanoid'

interface Props {
  slots: AvailabilitySlot[]
  onChange: (slots: AvailabilitySlot[]) => void
}

export function AvailabilityEditor({ slots, onChange }: Props) {
  const add = () =>
    onChange([...slots, { day: 'lundi', startTime: '08:00', endTime: '09:00' }])

  const remove = (i: number) => onChange(slots.filter((_, idx) => idx !== i))

  const update = (i: number, field: keyof AvailabilitySlot, value: string) => {
    const next = slots.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">Disponibilités</span>
        <Button variant="ghost" size="sm" onClick={add}>
          <Plus size={14} /> Ajouter un créneau
        </Button>
      </div>

      {slots.length === 0 && (
        <p className="text-xs text-slate-400 italic">Aucun créneau — considéré disponible tout le temps.</p>
      )}

      {slots.map((slot, i) => (
        <div key={i} className="flex gap-2 items-center">
          <select
            value={slot.day}
            onChange={(e) => update(i, 'day', e.target.value as DayOfWeek)}
            className="border border-slate-200 rounded-lg text-sm px-2 py-1.5 flex-1"
          >
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={slot.startTime}
            onChange={(e) => update(i, 'startTime', e.target.value)}
            className="border border-slate-200 rounded-lg text-sm px-2 py-1.5 w-24"
          >
            {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <span className="text-slate-400 text-sm">→</span>
          <select
            value={slot.endTime}
            onChange={(e) => update(i, 'endTime', e.target.value)}
            className="border border-slate-200 rounded-lg text-sm px-2 py-1.5 w-24"
          >
            {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600 p-1">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
