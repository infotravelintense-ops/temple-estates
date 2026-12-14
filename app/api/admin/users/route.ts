export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json({ users })
  } catch (error: any) {
    console.error('Users list error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const data = await request.json()
    const email = data?.email?.trim()?.toLowerCase()
    const name = data?.name?.trim()
    const password = data?.password
    const role = data?.role || 'admin'
    if (!email || !password) return NextResponse.json({ error: 'Email y contraseña requeridos' }, { status: 400 })
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return NextResponse.json({ error: 'Este email ya está registrado' }, { status: 409 })
    const hashed = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email, name: name || null, password: hashed, role },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    return NextResponse.json({ success: true, user })
  } catch (error: any) {
    console.error('User create error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const data = await request.json()
    const { id } = data
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    const updates: Record<string, any> = {}
    if (data.name !== undefined) updates.name = data.name?.trim() || null
    if (data.email) updates.email = data.email.trim().toLowerCase()
    if (data.role) updates.role = data.role
    if (data.password) updates.password = await bcrypt.hash(data.password, 12)
    const user = await prisma.user.update({
      where: { id },
      data: updates,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    return NextResponse.json({ success: true, user })
  } catch (error: any) {
    console.error('User update error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    const count = await prisma.user.count()
    if (count <= 1) return NextResponse.json({ error: 'No se puede eliminar el último usuario' }, { status: 400 })
    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('User delete error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
