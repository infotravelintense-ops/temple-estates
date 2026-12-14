export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

function slugify(name: string): string {
  return name.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const data = await request.json()
    const name = data?.name?.trim()
    if (!name) return NextResponse.json({ error: 'Nombre requerido' }, { status: 400 })
    let slug = slugify(name)
    const existing = await prisma.property.findUnique({ where: { slug } })
    if (existing) slug = `${slug}-${Date.now()}`
    const maxOrder = await prisma.property.aggregate({ _max: { displayOrder: true } })
    const property = await prisma.property.create({
      data: {
        name,
        slug,
        municipality: data?.municipality?.trim() || 'Costa del Sol',
        location: data?.location?.trim() || 'COSTA DEL SOL · SPAIN',
        price: data?.price || null,
        bedrooms: data?.bedrooms ? Number(data.bedrooms) : null,
        bathrooms: data?.bathrooms ? Number(data.bathrooms) : null,
        builtArea: data?.builtArea ? Number(data.builtArea) : null,
        plotSize: data?.plotSize ? Number(data.plotSize) : null,
        description: data?.description || null,
        descriptionEs: data?.descriptionEs || null,
        features: data?.features || null,
        featuresEs: data?.featuresEs || null,
        videoUrl: data?.videoUrl || null,
        published: false,
        displayOrder: (maxOrder._max.displayOrder ?? 0) + 1,
      },
    })
    return NextResponse.json({ success: true, property })
  } catch (error: any) {
    console.error('Property create error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const data = await request.json()
    const { id, ...updates } = data ?? {}
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    const cleanUpdates: Record<string, any> = {}
    for (const [key, val] of Object.entries(updates)) {
      if (val !== undefined) cleanUpdates[key] = val
    }
    if (cleanUpdates.name && !cleanUpdates.slug) {
      cleanUpdates.slug = slugify(cleanUpdates.name)
      const existing = await prisma.property.findFirst({ where: { slug: cleanUpdates.slug, NOT: { id } } })
      if (existing) cleanUpdates.slug = `${cleanUpdates.slug}-${Date.now()}`
    }
    const property = await prisma.property.update({ where: { id }, data: cleanUpdates })
    return NextResponse.json({ success: true, property })
  } catch (error: any) {
    console.error('Property update error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    await prisma.property.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Property delete error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
