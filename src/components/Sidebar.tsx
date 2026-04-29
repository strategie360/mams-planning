'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutGrid,
  Building2,
  Users,
  GraduationCap,
  AlertCircle,
  Calendar,
} from 'lucide-react'

const nav = [
  { href: '/', label: 'Tableau de bord', icon: LayoutGrid },
  { href: '/infrastructures', label: 'Infrastructures', icon: Building2 },
  { href: '/profs', label: 'Professeurs', icon: Users },
  { href: '/classes', label: 'Classes', icon: GraduationCap },
  { href: '/contraintes', label: 'Contraintes', icon: AlertCircle },
  { href: '/emploi-du-temps', label: 'Emploi du temps', icon: Calendar },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 bg-slate-900 text-white flex flex-col shrink-0">
      <div className="px-5 py-5 border-b border-slate-700">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">EPS Coordo</span>
        <h1 className="text-base font-semibold mt-0.5 text-white">Planning</h1>
      </div>

      <nav className="flex-1 py-4 space-y-0.5 px-2">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-700 text-xs text-slate-500">
        Données sauvegardées localement
      </div>
    </aside>
  )
}
