'use client'

import { useState, useRef, useCallback, type FormEvent } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LogOut, Save, Upload, Trash2, Star, GripVertical, Film } from 'lucide-react'
import { toast } from 'sonner'

interface PropertyImage {
  id: string
  url: string
  alt: string
  isPrimary: boolean
  displayOrder: number
}

interface PropertyData {
  id: string
  name: string
  slug: string
  municipality: string
  location: string
  price: string
  bedrooms: number | null
  bathrooms: number | null
  builtArea: number | null
  plotSize: number | null
  description: string
  descriptionEs: string
  features: string
  featuresEs: string
  videoUrl: string
  published: boolean
  featured: boolean
  homeFeatured: boolean
  displayOrder: number
  heroOrder: number | null
  homeOrder: number | null
  images: PropertyImage[]
  floorPlans: { id: string; url: string; label: string }[]
}

const PART_SIZE = 10 * 1024 * 1024 // 10 MB per part

export function PropertyEditorClient({ property }: { property: PropertyData }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [videoProgress, setVideoProgress] = useState(0)
  const [images, setImages] = useState<PropertyImage[]>(property?.images ?? [])
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const p = property ?? {} as PropertyData

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const fd = new FormData(e.currentTarget)
    try {
      const res = await fetch('/api/admin/properties', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: p.id,
          name: fd.get('name'),
          municipality: fd.get('municipality'),
          location: fd.get('location'),
          price: fd.get('price') || null,
          bedrooms: fd.get('bedrooms') ? Number(fd.get('bedrooms')) : null,
          bathrooms: fd.get('bathrooms') ? Number(fd.get('bathrooms')) : null,
          builtArea: fd.get('builtArea') ? Number(fd.get('builtArea')) : null,
          plotSize: fd.get('plotSize') ? Number(fd.get('plotSize')) : null,
          description: fd.get('description') || null,
          descriptionEs: fd.get('descriptionEs') || null,
          features: fd.get('features') || null,
          featuresEs: fd.get('featuresEs') || null,
          videoUrl: fd.get('videoUrl') || null,
          published: fd.get('published') === 'on',
          homeFeatured: fd.get('homeFeatured') === 'on',
          displayOrder: Number(fd.get('displayOrder') ?? 0),
          heroOrder: fd.get('heroOrder') ? Number(fd.get('heroOrder')) : null,
          homeOrder: fd.get('homeOrder') ? Number(fd.get('homeOrder')) : null,
        }),
      })
      if (res.ok) {
        toast.success('Propiedad guardada')
        router.refresh()
      } else {
        toast.error('Error al guardar')
      }
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (!file) continue
        const presignedRes = await fetch('/api/upload/presigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, contentType: file.type, isPublic: true }),
        })
        const { uploadUrl, cloud_storage_path } = await presignedRes.json()
        await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
        await fetch('/api/admin/property-images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId: p.id, cloudStoragePath: cloud_storage_path, isPublic: true }),
        })
      }
      toast.success('Imágenes subidas')
      router.refresh()
    } catch {
      toast.error('Error al subir imágenes')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1000 * 1024 * 1024) {
      toast.error('El vídeo no puede superar 1000 MB')
      return
    }
    setUploadingVideo(true)
    setVideoProgress(0)
    try {
      let cloud_storage_path: string
      if (file.size <= 100 * 1024 * 1024) {
        // Single-part upload
        const presignedRes = await fetch('/api/upload/presigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, contentType: file.type, isPublic: true }),
        })
        const data = await presignedRes.json()
        cloud_storage_path = data.cloud_storage_path
        await fetch(data.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
        setVideoProgress(100)
      } else {
        // Multipart upload
        const initRes = await fetch('/api/upload/multipart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'initiate', fileName: file.name, contentType: file.type, isPublic: true }),
        })
        const { uploadId, cloud_storage_path: csp } = await initRes.json()
        cloud_storage_path = csp
        const totalParts = Math.ceil(file.size / PART_SIZE)
        const parts: { ETag: string; PartNumber: number }[] = []
        for (let i = 0; i < totalParts; i++) {
          const start = i * PART_SIZE
          const end = Math.min(start + PART_SIZE, file.size)
          const blob = file.slice(start, end)
          const partNum = i + 1
          const urlRes = await fetch('/api/upload/multipart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'presign-part', cloud_storage_path, uploadId, partNumber: partNum }),
          })
          const { url } = await urlRes.json()
          const uploadRes = await fetch(url, { method: 'PUT', body: blob })
          const etag = uploadRes.headers.get('ETag') || ''
          parts.push({ ETag: etag, PartNumber: partNum })
          setVideoProgress(Math.round(((i + 1) / totalParts) * 100))
        }
        await fetch('/api/upload/multipart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'complete', cloud_storage_path, uploadId, parts }),
        })
      }
      // Get public URL from server and save to property
      const urlRes2 = await fetch('/api/admin/video-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cloud_storage_path }),
      })
      const { url: videoUrl } = await urlRes2.json()
      await fetch('/api/admin/properties', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: p.id, videoUrl }),
      })
      toast.success('Vídeo subido correctamente')
      router.refresh()
    } catch (err) {
      console.error(err)
      toast.error('Error al subir el vídeo')
    } finally {
      setUploadingVideo(false)
      setVideoProgress(0)
      e.target.value = ''
    }
  }

  async function deleteImage(imageId: string) {
    if (!confirm('¿Eliminar esta imagen?')) return
    await fetch('/api/admin/property-images', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: imageId }),
    })
    setImages(prev => prev.filter(i => i.id !== imageId))
    toast.success('Imagen eliminada')
  }

  // Drag & drop reorder
  function handleDragStart(idx: number) {
    setDragIdx(idx)
  }

  function handleDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    const newImages = [...images]
    const [moved] = newImages.splice(dragIdx, 1)
    newImages.splice(idx, 0, moved)
    setImages(newImages)
    setDragIdx(idx)
  }

  async function handleDragEnd() {
    setDragIdx(null)
    // Save new order — first image becomes primary
    const orderedIds = images.map(i => i.id)
    await fetch('/api/admin/property-images/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ propertyId: p.id, orderedIds }),
    })
    setImages(prev => prev.map((img, i) => ({ ...img, displayOrder: i, isPrimary: i === 0 })))
    toast.success('Orden actualizado — la primera imagen es la principal')
  }

  const inputClass = 'bg-white border border-silver/20 text-ink font-body text-[14px] py-2.5 px-3 focus:outline-none focus:border-ink/40 transition-colors duration-300 w-full'
  const labelClass = 'font-body text-taupe text-[11px] tracking-wide uppercase mb-1.5 block'

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="bg-ink text-alabaster">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/properties" className="text-alabaster/60 hover:text-alabaster"><ArrowLeft className="w-4 h-4" /></Link>
            <span className="font-heading text-[12px] tracking-editorial uppercase truncate max-w-[200px]">{p?.name ?? 'Editar propiedad'}</span>
          </div>
          <button onClick={() => signOut({ redirectTo: '/admin/login' })} className="flex items-center gap-2 font-body text-[11px] text-alabaster/60 hover:text-alabaster"><LogOut className="w-3.5 h-3.5" />Cerrar sesión</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Datos básicos */}
          <div>
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase mb-6">Datos básicos</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label className={labelClass}>Nombre</label><input name="name" defaultValue={p?.name ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Municipio</label><input name="municipality" defaultValue={p?.municipality ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Ubicación (sufijo)</label><input name="location" defaultValue={p?.location ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Precio</label><input name="price" defaultValue={p?.price ?? ''} placeholder="Ej: €2.450.000" className={inputClass} /></div>
              <div><label className={labelClass}>Dormitorios</label><input name="bedrooms" type="number" defaultValue={p?.bedrooms ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Baños</label><input name="bathrooms" type="number" defaultValue={p?.bathrooms ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Superficie construida (m²)</label><input name="builtArea" type="number" defaultValue={p?.builtArea ?? ''} className={inputClass} /></div>
              <div><label className={labelClass}>Parcela (m²)</label><input name="plotSize" type="number" defaultValue={p?.plotSize ?? ''} className={inputClass} /></div>
            </div>
          </div>

          {/* Textos bilingües */}
          <div>
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase mb-6">Descripción</h3>
            <div className="space-y-4">
              <div><label className={labelClass}>Descripción (Inglés)</label><textarea name="description" rows={4} defaultValue={p?.description ?? ''} className={inputClass + ' resize-y'} /></div>
              <div><label className={labelClass}>Descripción (Español)</label><textarea name="descriptionEs" rows={4} defaultValue={p?.descriptionEs ?? ''} className={inputClass + ' resize-y'} /></div>
              <div><label className={labelClass}>Características — Inglés (separadas por comas)</label><textarea name="features" rows={2} defaultValue={p?.features ?? ''} className={inputClass + ' resize-y'} placeholder="Infinity pool, Sea views, Smart home..." /></div>
              <div><label className={labelClass}>Características — Español (separadas por comas)</label><textarea name="featuresEs" rows={2} defaultValue={p?.featuresEs ?? ''} className={inputClass + ' resize-y'} placeholder="Piscina infinita, Vistas al mar, Domótica..." /></div>
            </div>
          </div>

          {/* Orden y visibilidad */}
          <div>
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase mb-6">Orden y visibilidad</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div><label className={labelClass}>Orden general</label><input name="displayOrder" type="number" defaultValue={p?.displayOrder ?? 0} className={inputClass} /></div>
              <div><label className={labelClass}>Orden en hero</label><input name="heroOrder" type="number" defaultValue={p?.heroOrder ?? ''} placeholder="Vacío = excluir" className={inputClass} /></div>
              <div><label className={labelClass}>Orden en inicio</label><input name="homeOrder" type="number" defaultValue={p?.homeOrder ?? ''} className={inputClass} /></div>
            </div>
            <div className="flex items-center gap-8">
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="published" defaultChecked={p?.published} className="accent-ink" /><span className="font-body text-[13px] text-ink">Publicada</span></label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="homeFeatured" defaultChecked={p?.homeFeatured} className="accent-ink" /><span className="font-body text-[13px] text-ink">Destacada en inicio</span></label>
            </div>
          </div>

          <button type="submit" disabled={saving} className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-alabaster bg-ink hover:bg-ink/90 px-8 py-3 transition-all duration-300 disabled:opacity-50 uppercase">
            <Save className="w-3.5 h-3.5" />{saving ? 'Guardando...' : 'Guardar'}
          </button>
        </form>

        {/* Vídeo */}
        <div className="mt-12 pt-12 border-t border-silver/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase">Vídeo</h3>
            <label className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-6 py-2.5 transition-all cursor-pointer uppercase">
              <Film className="w-3.5 h-3.5" />{uploadingVideo ? `Subiendo ${videoProgress}%` : 'Subir vídeo'}
              <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" disabled={uploadingVideo} />
            </label>
          </div>
          {uploadingVideo && (
            <div className="w-full h-2 bg-silver/20 mb-4">
              <div className="h-2 bg-ink transition-all duration-300" style={{ width: `${videoProgress}%` }} />
            </div>
          )}
          {p?.videoUrl && (
            <div className="mb-4">
              <div className="flex items-center gap-3">
                <input name="videoUrl" defaultValue={p.videoUrl} className={inputClass + ' flex-1'} readOnly />
              </div>
              <p className="font-body text-taupe/50 text-[11px] mt-2">Sube un vídeo nuevo para reemplazarlo o edita la URL manualmente en el formulario superior.</p>
            </div>
          )}
          <p className="font-body text-taupe/50 text-[11px]">Formatos: MP4, MOV, AVI, WebM — máximo 1000 MB por subida.</p>
        </div>

        {/* Imágenes con drag-reorder */}
        <div className="mt-12 pt-12 border-t border-silver/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-ink text-[12px] tracking-editorial uppercase">Imágenes</h3>
            <label className="flex items-center gap-2 font-body text-[11px] tracking-editorial text-ink border border-silver/30 hover:border-ink px-6 py-2.5 transition-all cursor-pointer uppercase">
              <Upload className="w-3.5 h-3.5" />{uploading ? 'Subiendo...' : 'Subir imágenes'}
              <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
          <p className="font-body text-taupe/50 text-[11px] mb-6">Arrastra las imágenes para reordenar. La primera será la imagen principal.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <div
                key={img.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className={`relative group cursor-grab active:cursor-grabbing ${
                  dragIdx === idx ? 'opacity-50 ring-2 ring-ink' : ''
                }`}
              >
                <div className="relative aspect-[4/3] bg-silver/10 overflow-hidden">
                  <Image src={img.url} alt={img.alt ?? ''} fill className="object-cover" sizes="200px" />
                  <div className="absolute top-2 left-2">
                    <GripVertical className="w-4 h-4 text-white drop-shadow" />
                  </div>
                </div>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button type="button" onClick={() => deleteImage(img.id)} className="bg-white/90 p-1.5">
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>
                {idx === 0 && (
                  <div className="absolute bottom-0 left-0 right-0 bg-ink/80 text-alabaster text-[9px] text-center py-1 tracking-wide uppercase">
                    Principal
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
