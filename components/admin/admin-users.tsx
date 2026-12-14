'use client'

import { useState, useEffect } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LogOut, Plus, Trash2, Edit, Save, X, Users, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

interface UserRow {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
}

export function AdminUsersClient() {
  const router = useRouter()
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' })
  const [showPwd, setShowPwd] = useState(false)
  const [saving, setSaving] = useState(false)

  async function loadUsers() {
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      setUsers(data?.users ?? [])
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { loadUsers() }, [])

  function startCreate() {
    setEditingId(null)
    setForm({ name: '', email: '', password: '', role: 'admin' })
    setShowCreate(true)
  }

  function startEdit(u: UserRow) {
    setShowCreate(false)
    setEditingId(u.id)
    setForm({ name: u.name || '', email: u.email, password: '', role: u.role })
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (showCreate) {
        if (!form.email || !form.password) { toast.error('Email y contraseña son obligatorios'); setSaving(false); return }
        const res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        const data = await res.json()
        if (res.ok) { toast.success('Usuario creado'); setShowCreate(false); loadUsers() }
        else { toast.error(data?.error || 'Error al crear') }
      } else if (editingId) {
        const body: Record<string, any> = { id: editingId, name: form.name, email: form.email, role: form.role }
        if (form.password) body.password = form.password
        const res = await fetch('/api/admin/users', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (res.ok) { toast.success('Usuario actualizado'); setEditingId(null); loadUsers() }
        else { const data = await res.json(); toast.error(data?.error || 'Error al actualizar') }
      }
    } catch { toast.error('Error de conexión') }
    setSaving(false)
  }

  async function deleteUser(id: string, email: string) {
    if (!confirm(`¿Eliminar al usuario ${email}? Esta acción no se puede deshacer.`)) return
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const data = await res.json()
    if (res.ok) { toast.success('Usuario eliminado'); loadUsers() }
    else { toast.error(data?.error || 'Error al eliminar') }
  }

  const inputClass = 'bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 transition-colors w-full'
  const labelClass = 'font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block'

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-alabaster/60 hover:text-alabaster"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase">Usuarios</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-ink text-[14px] tracking-editorial uppercase">{users.length} usuarios</h2>
          <button onClick={startCreate} className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-6 py-2.5 transition-all uppercase">
            <Plus className="w-3.5 h-3.5" />Nuevo usuario
          </button>
        </div>

        {/* Leyenda de roles y permisos */}
        <div className="bg-white border border-silver/20 p-5 mb-8">
          <p className="font-body text-taupe text-[11px] tracking-wide uppercase mb-3">Función y permisos de cada rol</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="font-body text-ink text-[13px] font-medium">Administrador</p>
              <p className="font-body text-taupe/70 text-[12px] leading-relaxed mt-1">
                Acceso completo: propiedades, hero, consultas, textos legales y gestión de usuarios (crear, editar y eliminar).
              </p>
            </div>
            <div>
              <p className="font-body text-ink text-[13px] font-medium">Editor</p>
              <p className="font-body text-taupe/70 text-[12px] leading-relaxed mt-1">
                Gestión de contenido: propiedades, hero, consultas y textos. No gestiona usuarios ni permisos.
              </p>
            </div>
          </div>
        </div>

        {/* Formulario crear/editar */}
        {(showCreate || editingId) && (
          <div className="bg-white border border-silver/20 p-6 mb-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase">{showCreate ? 'Crear usuario' : 'Editar usuario'}</h3>
              <button onClick={() => { setShowCreate(false); setEditingId(null) }} className="text-taupe hover:text-ink"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className={labelClass}>Nombre</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputClass} /></div>
              <div><label className={labelClass}>Email *</label><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputClass} /></div>
              <div>
                <label className={labelClass}>Contraseña {editingId ? '(dejar vacío para no cambiar)' : '*'}</label>
                <div className="relative">
                  <input type={showPwd ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className={inputClass + ' pr-10'} />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-taupe">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className={labelClass}>Rol</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputClass}>
                  <option value="admin">Administrador</option>
                  <option value="editor">Editor</option>
                </select>
              </div>
            </div>
            <button onClick={handleSave} disabled={saving} className="font-body text-[11px] tracking-editorial text-alabaster bg-ink hover:bg-ink/90 px-8 py-2.5 transition-all uppercase disabled:opacity-50">
              {saving ? 'Guardando...' : (showCreate ? 'Crear' : 'Guardar cambios')}
            </button>
          </div>
        )}

        {/* Lista */}
        {loading ? (
          <p className="font-body text-taupe/60 text-[14px]">Cargando...</p>
        ) : (
          <div className="space-y-3">
            {users.map(u => (
              <div key={u.id} className="bg-white border border-silver/20 p-4 flex items-center gap-4">
                <Users className="w-4 h-4 text-silver/40 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-body text-ink text-[14px] truncate">{u.name || u.email}</p>
                  <p className="font-body text-taupe/60 text-[11px]">{u.email} · {u.role === 'admin' ? 'Administrador' : 'Editor'}</p>
                </div>
                <button onClick={() => startEdit(u)} className="p-2" title="Editar">
                  <Edit className="w-4 h-4 text-taupe hover:text-ink transition-colors" />
                </button>
                <button onClick={() => deleteUser(u.id, u.email)} className="p-2" title="Eliminar">
                  <Trash2 className="w-4 h-4 text-silver/40 hover:text-red-500 transition-colors" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
