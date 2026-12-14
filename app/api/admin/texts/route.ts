export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const texts = await prisma.siteText.findMany({ orderBy: [{ category: 'asc' }, { key: 'asc' }] })
    return NextResponse.json({ texts })
  } catch (error: any) {
    console.error('Texts list error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const data = await request.json()
    const { id, textEn, textEs } = data
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    const text = await prisma.siteText.update({
      where: { id },
      data: { textEn: textEn ?? '', textEs: textEs ?? '' },
    })
    return NextResponse.json({ success: true, text })
  } catch (error: any) {
    console.error('Text update error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
