'use client'

import { useStore } from '@/lib/store'
import { Card, CardBody } from '@/components/ui/Card'
import { Building2, Users, GraduationCap, AlertCircle, Calendar, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import { checkConstraints } from '@/lib/constraints'

export default function Dashboard() {
  const { infrastructures, teachers, classes, constraints, schedule } = useStore()

  const violations = checkConstraints(schedule, constraints, infrastructures, teachers)
  const hardViolations = violations.filter((v) => v.priority === 'obligatoire')

  const stats = [
    { label: 'Infrastructures', value: infrastructures.length, icon: Building2, href: '/infrastructures', color: 'text-blue-600 bg-blue-50' },
    { label: 'Professeurs', value: teachers.length, icon: Users, href: '/profs', color: 'text-violet-600 bg-violet-50' },
    { label: 'Classes', value: classes.length, icon: GraduationCap, href: '/classes', color: 'text-green-600 bg-green-50' },
    { label: 'Contraintes', value: constraints.length, icon: AlertCircle, href: '/contraintes', color: 'text-amber-600 bg-amber-50' },
    { label: 'Créneaux planifiés', value: schedule.length, icon: Calendar, href: '/emploi-du-temps', color: 'text-slate-600 bg-slate-100' },
  ]

  const readyToSchedule = infrastructures.length > 0 && teachers.length > 0 && classes.length > 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Bienvenue dans l&apos;outil de planification EPS.</p>
      </div>

      <div className={`rounded-xl px-5 py-4 flex items-start gap-3 ${hardViolations.length > 0 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
        {hardViolations.length > 0
          ? <XCircle size={20} className="text-red-500 mt-0.5 shrink-0" />
          : <CheckCircle size={20} className="text-green-500 mt-0.5 shrink-0" />}
        <div>
          <p className={`font-medium text-sm ${hardViolations.length > 0 ? 'text-red-700' : 'text-green-700'}`}>
            {hardViolations.length > 0
              ? `${hardViolations.length} violation(s) obligatoire(s) dans l'emploi du temps`
              : violations.length > 0
                ? `${violations.length} contrainte(s) souhaitées non respectées — aucune violation bloquante`
                : schedule.length === 0
                  ? 'Aucun créneau planifié pour l\'instant'
                  : 'Emploi du temps valide — toutes les contraintes respectées'}
          </p>
          {hardViolations.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {hardViolations.slice(0, 3).map((v) => (
                <li key={v.constraintId} className="text-xs text-red-600">· {v.message}</li>
              ))}
              {hardViolations.length > 3 && (
                <li className="text-xs text-red-600">· ...et {hardViolations.length - 3} autre(s)</li>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={href} href={href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardBody className="flex flex-col gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      {!readyToSchedule && (
        <Card>
          <CardBody>
            <h2 className="font-semibold text-slate-800 mb-3">Pour commencer</h2>
            <ol className="space-y-2">
              {[
                { done: infrastructures.length > 0, text: 'Ajouter au moins une infrastructure', href: '/infrastructures' },
                { done: teachers.length > 0, text: 'Ajouter les professeurs EPS', href: '/profs' },
                { done: classes.length > 0, text: 'Ajouter les classes', href: '/classes' },
              ].map((step, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  {step.done
                    ? <CheckCircle size={16} className="text-green-500 shrink-0" />
                    : <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0 inline-block" />}
                  <Link href={step.href} className={step.done ? 'text-slate-400 line-through' : 'text-blue-600 hover:underline'}>
                    {step.text}
                  </Link>
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>
      )}
    </div>
  )
}
