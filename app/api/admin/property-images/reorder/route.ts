export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const { propertyId, orderedIds } = await request.json()
    if (!propertyId || !orderedIds?.length) return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })

    // Update display order and set first as primary
    for (let i = 0; i < orderedIds.length; i++) {
      await prisma.propertyImage.update({
        where: { id: orderedIds[i] },
        data: { displayOrder: i, isPrimary: i === 0 },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Reorder error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
