export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { imageUrl, videoUrl, propertyId } = await request.json()
    if (!imageUrl) return NextResponse.json({ error: 'imageUrl required' }, { status: 400 })

    const max = await prisma.heroSlide.aggregate({ _max: { displayOrder: true } })
    const nextOrder = (max?._max?.displayOrder ?? -1) + 1

    const slide = await prisma.heroSlide.create({
      data: {
        imageUrl,
        videoUrl: videoUrl ?? null,
        propertyId: propertyId ?? null,
        displayOrder: nextOrder,
        active: true,
      },
    })
    return NextResponse.json({ success: true, slide })
  } catch (error: any) {
    console.error('Hero create error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id, ...updates } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    const slide = await prisma.heroSlide.update({ where: { id }, data: updates })
    return NextResponse.json({ success: true, slide })
  } catch (error: any) {
    console.error('Hero update error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    await prisma.heroSlide.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Hero delete error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
