'use client'

import { useState, useEffect } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { ArrowLeft, LogOut, Save, FileText } from 'lucide-react'
import { toast } from 'sonner'

interface SiteText {
  id: string
  key: string
  label: string
  textEn: string
  textEs: string
  category: string
}

const CATEGORY_LABELS: Record<string, string> = {
  home: 'Página de inicio',
  properties: 'Propiedades',
  behind: 'Detrás de Temple',
  contact: 'Contacto / Consultas',
  legal: 'Legal',
  general: 'General',
}

export function AdminTextsClient() {
  const [texts, setTexts] = useState<SiteText[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Record<string, { textEn: string; textEs: string }>>({})

  async function loadTexts() {
    try {
      const res = await fetch('/api/admin/texts')
      const data = await res.json()
      const items = data?.texts ?? []
      setTexts(items)
      const vals: Record<string, { textEn: string; textEs: string }> = {}
      items.forEach((t: SiteText) => { vals[t.id] = { textEn: t.textEn, textEs: t.textEs } })
      setEditValues(vals)
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { loadTexts() }, [])

  async function saveText(id: string) {
    const vals = editValues[id]
    if (!vals) return
    setSaving(id)
    try {
      const res = await fetch('/api/admin/texts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, textEn: vals.textEn, textEs: vals.textEs }),
      })
      if (res.ok) toast.success('Texto guardado')
      else toast.error('Error al guardar')
    } catch { toast.error('Error de conexión') }
    setSaving(null)
  }

  function updateField(id: string, field: 'textEn' | 'textEs', value: string) {
    setEditValues(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }))
  }

  // Group by category
  const grouped = texts.reduce<Record<string, SiteText[]>>((acc, t) => {
    const cat = t.category || 'general'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(t)
    return acc
  }, {})

  const inputClass = 'bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 transition-colors w-full resize-y'

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-alabaster/60 hover:text-alabaster"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase">Textos de la web</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        {loading ? (
          <p className="font-body text-taupe/60 text-[14px]">Cargando...</p>
        ) : texts.length === 0 ? (
          <div className="bg-white border border-silver/20 p-8 text-center">
            <FileText className="w-8 h-8 text-silver/40 mx-auto mb-4" />
            <p className="font-body text-taupe text-[14px]">Aún no hay textos configurados.</p>
            <p className="font-body text-taupe/60 text-[12px] mt-2">Los textos editables se cargarán automáticamente.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([cat, items]) => (
              <div key={cat}>
                <h2 className="font-heading text-ink text-[13px] tracking-editorial uppercase mb-6 pb-3 border-b border-silver/20">
                  {CATEGORY_LABELS[cat] || cat}
                </h2>
                <div className="space-y-6">
                  {items.map(t => (
                    <div key={t.id} className="bg-white border border-silver/20 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-body text-ink text-[13px] font-medium">{t.label}</p>
                          <p className="font-body text-taupe/50 text-[10px] tracking-wide uppercase mt-0.5">{t.key}</p>
                        </div>
                        <button
                          onClick={() => saveText(t.id)}
                          disabled={saving === t.id}
                          className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-5 py-2 transition-all uppercase disabled:opacity-50"
                        >
                          <Save className="w-3 h-3" />{saving === t.id ? 'Guardando...' : 'Guardar'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="font-body text-taupe text-[10px] tracking-wide uppercase mb-1 block">Inglés</label>
                          <textarea
                            value={editValues[t.id]?.textEn ?? ''}
                            onChange={e => updateField(t.id, 'textEn', e.target.value)}
                            rows={3}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="font-body text-taupe text-[10px] tracking-wide uppercase mb-1 block">Español</label>
                          <textarea
                            value={editValues[t.id]?.textEs ?? ''}
                            onChange={e => updateField(t.id, 'textEs', e.target.value)}
                            rows={3}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
