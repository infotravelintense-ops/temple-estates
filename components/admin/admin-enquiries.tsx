'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LogOut, MessageSquare, Check, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface EnquiryRow {
  id: string
  name: string
  email: string
  telephone: string | null
  message: string
  propertyName: string | null
  agentName: string | null
  status: string
  createdAt: string
}

export function AdminEnquiriesClient({ enquiries }: { enquiries: EnquiryRow[] }) {
  const router = useRouter()
  const safeEnqs = enquiries ?? []

  async function markRead(id: string) {
    await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'read' }),
    })
    router.refresh()
  }

  async function deleteEnquiry(id: string) {
    if (!confirm('¿Eliminar esta consulta?')) return
    await fetch('/api/admin/enquiries', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    toast.success('Consulta eliminada')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-alabaster/60 hover:text-alabaster transition-colors"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase">Consultas</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <h2 className="font-heading text-ink text-[14px] tracking-editorial uppercase mb-8">{safeEnqs.length} consultas</h2>
        {safeEnqs.length === 0 ? (
          <div className="bg-white border border-silver/20 p-8 text-center">
            <MessageSquare className="w-8 h-8 text-silver/40 mx-auto mb-4" />
            <p className="font-body text-taupe text-[14px]">Aún no hay consultas recibidas.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {safeEnqs.map((e: EnquiryRow) => (
              <div key={e?.id} className={`bg-white border p-6 ${e?.status === 'new' ? 'border-ink/30' : 'border-silver/20'}`}>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="font-body text-ink text-[14px] font-medium">{e?.name}</p>
                    <p className="font-body text-taupe/60 text-[12px]">{e?.email}{e?.telephone ? ` · ${e.telephone}` : ''}</p>
                    {e?.propertyName && <p className="font-body text-ink/50 text-[11px] tracking-wide uppercase mt-1">Propiedad: {e.propertyName}</p>}
                    {e?.agentName && <p className="font-body text-ink text-[11px] tracking-wide uppercase mt-1 font-medium">Dirigida a: {e.agentName}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-body text-taupe/40 text-[10px] tracking-wide">
                      {new Date(e?.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    {e?.status === 'new' && (
                      <button onClick={() => markRead(e.id)} className="p-1.5 border border-silver/20 hover:border-ink/30" title="Marcar como leída">
                        <Check className="w-3.5 h-3.5 text-taupe" />
                      </button>
                    )}
                    <button onClick={() => deleteEnquiry(e.id)} className="p-1.5" title="Eliminar">
                      <Trash2 className="w-3.5 h-3.5 text-silver/40 hover:text-red-500 transition-colors" />
                    </button>
                  </div>
                </div>
                <p className="font-body text-ink/80 text-[13px] leading-relaxed whitespace-pre-wrap">{e?.message}</p>
                {e?.status === 'new' && <span className="inline-block mt-3 font-body text-[9px] tracking-wide uppercase bg-ink text-alabaster px-2 py-0.5">Nueva</span>}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
