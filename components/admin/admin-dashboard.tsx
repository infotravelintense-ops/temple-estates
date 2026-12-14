'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { Building, MessageSquare, LogOut, Users, Layers, FileText } from 'lucide-react'

interface AdminDashboardProps {
  stats: {
    properties: number
    enquiries: number
    newEnquiries: number
    users: number
  }
}

export function AdminDashboardClient({ stats }: AdminDashboardProps) {
  const s = stats ?? { properties: 0, enquiries: 0, newEnquiries: 0, users: 0 }

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/assets/logo/Temple_Estates_Logo_TRANSPARENT_derived.png"
              alt="Temple Estates"
              width={40}
              height={40}
              className="w-[36px] h-[36px] object-contain brightness-0 invert"
            />
            <span className="font-heading text-[12px] tracking-editorial uppercase">Back Office</span>
          </div>
          <button
            onClick={() => signOut({ redirectTo: '/admin/login' })}
            className="flex items-center gap-2 font-body text-[11px] tracking-wide text-alabaster/60 hover:text-alabaster transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-12">
        <h1 className="font-heading text-ink text-[16px] tracking-editorial uppercase mb-10">Panel de Control</h1>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 border border-silver/20">
            <div className="flex items-center gap-3 mb-3">
              <Building className="w-4 h-4 text-taupe" />
              <span className="font-body text-taupe text-[11px] tracking-wide uppercase">Propiedades</span>
            </div>
            <p className="font-body text-ink text-[28px] font-light">{s.properties}</p>
          </div>
          <div className="bg-white p-6 border border-silver/20">
            <div className="flex items-center gap-3 mb-3">
              <MessageSquare className="w-4 h-4 text-taupe" />
              <span className="font-body text-taupe text-[11px] tracking-wide uppercase">Consultas</span>
            </div>
            <p className="font-body text-ink text-[28px] font-light">{s.enquiries}</p>
          </div>
          <div className="bg-white p-6 border border-silver/20">
            <div className="flex items-center gap-3 mb-3">
              <MessageSquare className="w-4 h-4 text-ink" />
              <span className="font-body text-ink text-[11px] tracking-wide uppercase font-medium">Nuevas</span>
            </div>
            <p className="font-body text-ink text-[28px] font-light">{s.newEnquiries}</p>
          </div>
          <div className="bg-white p-6 border border-silver/20">
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-4 h-4 text-taupe" />
              <span className="font-body text-taupe text-[11px] tracking-wide uppercase">Usuarios</span>
            </div>
            <p className="font-body text-ink text-[28px] font-light">{s.users}</p>
          </div>
        </div>

        {/* Navegación */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/admin/properties" className="group bg-white p-6 border border-silver/20 hover:border-ink/30 transition-colors duration-300">
            <Building className="w-5 h-5 text-taupe group-hover:text-ink mb-3 transition-colors" />
            <h3 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-2">Propiedades</h3>
            <p className="font-body text-taupe/60 text-[13px]">Crear, editar y gestionar propiedades</p>
          </Link>
          <Link href="/admin/enquiries" className="group bg-white p-6 border border-silver/20 hover:border-ink/30 transition-colors duration-300">
            <MessageSquare className="w-5 h-5 text-taupe group-hover:text-ink mb-3 transition-colors" />
            <h3 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-2">Consultas</h3>
            <p className="font-body text-taupe/60 text-[13px]">Ver consultas recibidas</p>
          </Link>
          <Link href="/admin/hero" className="group bg-white p-6 border border-silver/20 hover:border-ink/30 transition-colors duration-300">
            <Layers className="w-5 h-5 text-taupe group-hover:text-ink mb-3 transition-colors" />
            <h3 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-2">Hero</h3>
            <p className="font-body text-taupe/60 text-[13px]">Configurar imágenes del hero</p>
          </Link>
          <Link href="/admin/users" className="group bg-white p-6 border border-silver/20 hover:border-ink/30 transition-colors duration-300">
            <Users className="w-5 h-5 text-taupe group-hover:text-ink mb-3 transition-colors" />
            <h3 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-2">Usuarios</h3>
            <p className="font-body text-taupe/60 text-[13px]">Crear, editar y eliminar usuarios</p>
          </Link>
          <Link href="/admin/texts" className="group bg-white p-6 border border-silver/20 hover:border-ink/30 transition-colors duration-300">
            <FileText className="w-5 h-5 text-taupe group-hover:text-ink mb-3 transition-colors" />
            <h3 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-2">Textos</h3>
            <p className="font-body text-taupe/60 text-[13px]">Editar textos de la web (EN/ES)</p>
          </Link>
        </div>
      </main>
    </div>
  )
}
