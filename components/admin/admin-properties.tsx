'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LogOut, Eye, EyeOff, Star, Edit, Trash2, Plus, Building } from 'lucide-react'
import { toast } from 'sonner'

interface PropertyRow {
  id: string
  name: string
  slug: string
  municipality: string
  published: boolean
  featured: boolean
  homeFeatured: boolean
  displayOrder: number
  heroOrder: number | null
  homeOrder: number | null
  imageUrl: string | null
}

export function AdminPropertiesClient({ properties }: { properties: PropertyRow[] }) {
  const router = useRouter()
  const safeProps = properties ?? []
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newMuni, setNewMuni] = useState('')
  const [creating, setCreating] = useState(false)

  async function togglePublish(id: string, published: boolean) {
    await fetch('/api/admin/properties', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, published: !published }),
    })
    router.refresh()
  }

  async function toggleHomeFeatured(id: string, homeFeatured: boolean) {
    await fetch('/api/admin/properties', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, homeFeatured: !homeFeatured }),
    })
    router.refresh()
  }

  async function deleteProperty(id: string, name: string) {
    if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return
    const res = await fetch('/api/admin/properties', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      toast.success('Propiedad eliminada')
      router.refresh()
    } else {
      toast.error('Error al eliminar')
    }
  }

  async function createProperty() {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/admin/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), municipality: newMuni.trim() || 'Costa del Sol' }),
      })
      const data = await res.json()
      if (res.ok && data?.property?.id) {
        toast.success('Propiedad creada')
        router.push(`/admin/properties/${data.property.id}`)
      } else {
        toast.error(data?.error || 'Error al crear')
      }
    } catch {
      toast.error('Error al crear')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-alabaster/60 hover:text-alabaster transition-colors"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase">Propiedades</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-ink text-[14px] tracking-editorial uppercase">{safeProps.length} propiedades</h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-6 py-2.5 transition-all uppercase"
          >
            <Plus className="w-3.5 h-3.5" />Nueva propiedad
          </button>
        </div>

        {showCreate && (
          <div className="bg-white border border-silver/20 p-6 mb-8 space-y-4">
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase">Crear propiedad</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block">Nombre *</label>
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ej: Villa Serena" className="bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 w-full" />
              </div>
              <div>
                <label className="font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block">Municipio</label>
                <input value={newMuni} onChange={e => setNewMuni(e.target.value)} placeholder="Ej: Marbella" className="bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 w-full" />
              </div>
            </div>
            <button onClick={createProperty} disabled={creating || !newName.trim()} className="font-body text-[11px] tracking-editorial text-alabaster bg-ink hover:bg-ink/90 px-8 py-2.5 transition-all uppercase disabled:opacity-50">
              {creating ? 'Creando...' : 'Crear'}
            </button>
          </div>
        )}

        <div className="space-y-3">
          {safeProps.map((p: PropertyRow) => (
            <div key={p?.id} className="bg-white border border-silver/20 p-4 flex items-center gap-4">
              {p?.imageUrl && (
                <div className="relative w-16 h-12 flex-shrink-0 bg-silver/10 overflow-hidden">
                  <Image src={p.imageUrl} alt={p?.name ?? ''} fill className="object-cover" sizes="64px" />
                </div>
              )}
              {!p?.imageUrl && <div className="w-16 h-12 flex-shrink-0 bg-silver/10 flex items-center justify-center"><Building className="w-4 h-4 text-silver/40" /></div>}
              <div className="flex-1 min-w-0">
                <p className="font-body text-ink text-[14px] truncate">{p?.name}</p>
                <p className="font-body text-taupe/60 text-[11px]">{p?.municipality} {p?.published ? '' : '· No publicada'}</p>
              </div>
              <button onClick={() => toggleHomeFeatured(p?.id, p?.homeFeatured)} className="p-2" title="Destacar en inicio">
                <Star className={`w-4 h-4 ${p?.homeFeatured ? 'text-taupe fill-taupe' : 'text-silver/30'}`} />
              </button>
              <button onClick={() => togglePublish(p?.id, p?.published)} className="p-2" title="Publicar/Ocultar">
                {p?.published ? <Eye className="w-4 h-4 text-ink" /> : <EyeOff className="w-4 h-4 text-silver/30" />}
              </button>
              <Link href={`/admin/properties/${p?.id}`} className="p-2" title="Editar">
                <Edit className="w-4 h-4 text-taupe hover:text-ink transition-colors" />
              </Link>
              <button onClick={() => deleteProperty(p?.id, p?.name)} className="p-2" title="Eliminar">
                <Trash2 className="w-4 h-4 text-silver/40 hover:text-red-500 transition-colors" />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
