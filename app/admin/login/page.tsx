'use client'

import { useState, type FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import Image from 'next/image'
import { LogIn } from 'lucide-react'

export default function AdminLoginPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    try {
      const result = await signIn('credentials', {
        email: fd.get('email'),
        password: fd.get('password'),
        redirect: false,
      })
      if (result?.error) {
        setError('Email o contraseña incorrectos')
      } else {
        window.location.href = '/admin'
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-alabaster flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <div className="flex justify-center mb-10">
          <Image
            src="/assets/logo/Temple_Estates_Logo_TRANSPARENT_derived.png"
            alt="Temple Estates"
            width={80}
            height={80}
            className="w-[60px] h-[60px] object-contain"
          />
        </div>
        <h1 className="font-heading text-ink text-[14px] tracking-editorial uppercase text-center mb-8">Back Office</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block">Email</label>
            <input name="email" type="email" required className="bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 w-full" />
          </div>
          <div>
            <label className="font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block">Contraseña</label>
            <input name="password" type="password" required className="bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 w-full" />
          </div>
          {error && <p className="font-body text-red-600 text-[12px]">{error}</p>}
          <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 w-full font-body text-[11px] tracking-editorial text-alabaster bg-ink hover:bg-ink/90 py-3 transition-all uppercase disabled:opacity-50">
            <LogIn className="w-3.5 h-3.5" />{loading ? 'Accediendo...' : 'Acceder'}
          </button>
        </form>
      </div>
    </div>
  )
}
