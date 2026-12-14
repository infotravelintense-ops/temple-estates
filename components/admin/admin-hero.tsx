'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ArrowLeft, LogOut, Eye, EyeOff, Trash2, ArrowUp, ArrowDown, Plus, X } from 'lucide-react'
import { toast } from 'sonner'

interface HeroSlide {
  id: string
  imageUrl: string
  videoUrl: string | null
  propertyId: string | null
  displayOrder: number
  active: boolean
}

interface PropertyOption {
  id: string
  name: string
  imageUrl: string
}

export function AdminHeroClient({ slides, properties }: { slides: HeroSlide[]; properties: PropertyOption[] }) {
  const router = useRouter()
  const safeSlides = [...(slides ?? [])].sort((a, b) => a.displayOrder - b.displayOrder)
  const [busy, setBusy] = useState(false)
  const [showAdd, setShowAdd] = useState(false)

  async function patch(body: Record<string, any>) {
    await fetch('/api/admin/hero', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  }

  async function toggleActive(id: string, active: boolean) {
    setBusy(true)
    await patch({ id, active: !active })
    router.refresh()
    setBusy(false)
  }

  async function move(index: number, dir: -1 | 1) {
    const target = safeSlides[index]
    const neighbour = safeSlides[index + dir]
    if (!target || !neighbour) return
    setBusy(true)
    // Swap display orders
    await patch({ id: target.id, displayOrder: neighbour.displayOrder })
    await patch({ id: neighbour.id, displayOrder: target.displayOrder })
    router.refresh()
    setBusy(false)
  }

  async function deleteSlide(id: string) {
    if (!confirm('¿Eliminar esta diapositiva del hero?')) return
    setBusy(true)
    await fetch('/api/admin/hero', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    toast.success('Diapositiva eliminada')
    router.refresh()
    setBusy(false)
  }

  async function addFromProperty(p: PropertyOption) {
    if (!p.imageUrl) { toast.error('Esta propiedad no tiene imagen'); return }
    setBusy(true)
    const res = await fetch('/api/admin/hero', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl: p.imageUrl, propertyId: p.id }),
    })
    if (res.ok) { toast.success('Diapositiva añadida'); setShowAdd(false); router.refresh() }
    else { toast.error('No se pudo añadir') }
    setBusy(false)
  }

  const activeCount = safeSlides.filter(s => s.active).length

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-alabaster/60 hover:text-alabaster"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase">Configuración del Hero</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        {/* Ayuda + acción añadir */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-ink text-[14px] tracking-editorial uppercase">
              Portada principal (Hero)
            </h2>
            <p className="font-body text-taupe/70 text-[12px] mt-2 max-w-xl leading-relaxed">
              Las diapositivas <strong>visibles</strong> se muestran en la portada en el orden indicado (de arriba a abajo).
              La primera visible es la que abre la web. Usa las flechas para reordenar, el ojo para mostrar u ocultar,
              y la papelera para eliminar. {activeCount} visible{activeCount === 1 ? '' : 's'} de {safeSlides.length}.
            </p>
          </div>
          <button
            onClick={() => setShowAdd(v => !v)}
            className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-6 py-2.5 transition-all uppercase flex-shrink-0 self-start"
          >
            {showAdd ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showAdd ? 'Cerrar' : 'Añadir diapositiva'}
          </button>
        </div>

        {/* Selector de propiedad para añadir */}
        {showAdd && (
          <div className="bg-white border border-silver/20 p-5 mb-8">
            <p className="font-body text-taupe text-[11px] tracking-wide uppercase mb-4">
              Elige una propiedad publicada (se usará su imagen principal)
            </p>
            {properties.length === 0 ? (
              <p className="font-body text-taupe/60 text-[13px]">No hay propiedades publicadas todavía.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {properties.map(p => (
                  <button
                    key={p.id}
                    onClick={() => addFromProperty(p)}
                    disabled={busy || !p.imageUrl}
                    className="group text-left border border-silver/20 hover:border-ink/40 transition-colors disabled:opacity-40"
                  >
                    <div className="relative aspect-[3/2] bg-silver/10 overflow-hidden">
                      {p.imageUrl && <Image src={p.imageUrl} alt={p.name} fill className="object-cover" sizes="200px" />}
                    </div>
                    <p className="font-body text-ink text-[11px] px-2 py-2 truncate">{p.name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lista de diapositivas */}
        <div className="space-y-4">
          {safeSlides.length === 0 && (
            <p className="font-body text-taupe/60 text-[14px]">No hay diapositivas. Usa «Añadir diapositiva».</p>
          )}
          {safeSlides.map((s: HeroSlide, i: number) => (
            <div key={s?.id} className={`bg-white border p-4 flex items-center gap-4 ${s?.active ? 'border-ink/25' : 'border-silver/20 opacity-70'}`}>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <button onClick={() => move(i, -1)} disabled={busy || i === 0} className="p-1 border border-silver/20 hover:border-ink/40 disabled:opacity-30" title="Subir">
                  <ArrowUp className="w-3.5 h-3.5 text-taupe" />
                </button>
                <button onClick={() => move(i, 1)} disabled={busy || i === safeSlides.length - 1} className="p-1 border border-silver/20 hover:border-ink/40 disabled:opacity-30" title="Bajar">
                  <ArrowDown className="w-3.5 h-3.5 text-taupe" />
                </button>
              </div>
              <div className="relative w-28 h-16 bg-silver/10 overflow-hidden flex-shrink-0">
                <Image src={s?.imageUrl ?? ''} alt="Hero slide" fill className="object-cover" sizes="112px" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-body text-ink text-[13px]">Posición {i + 1}</p>
                <p className={`font-body text-[11px] mt-0.5 ${s?.active ? 'text-ink/60' : 'text-taupe/50'}`}>
                  {s?.active ? (i === 0 ? 'Visible · abre la web' : 'Visible') : 'Oculta'}
                </p>
                {s?.videoUrl && <p className="font-body text-taupe/50 text-[11px] mt-0.5">Con vídeo</p>}
              </div>
              <button onClick={() => toggleActive(s?.id, s?.active)} disabled={busy} className="flex items-center gap-1.5 p-2 border border-silver/20 hover:border-ink/40" title={s?.active ? 'Ocultar' : 'Mostrar'}>
                {s?.active ? <Eye className="w-4 h-4 text-ink" /> : <EyeOff className="w-4 h-4 text-silver/40" />}
                <span className="font-body text-[10px] uppercase tracking-wide text-taupe">{s?.active ? 'Ocultar' : 'Mostrar'}</span>
              </button>
              <button onClick={() => deleteSlide(s?.id)} disabled={busy} className="p-2" title="Eliminar">
                <Trash2 className="w-4 h-4 text-red-400 hover:text-red-600" />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
