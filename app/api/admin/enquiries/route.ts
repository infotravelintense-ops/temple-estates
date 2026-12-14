export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id, status } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: { status: status ?? 'read', readAt: new Date() },
    })

    return NextResponse.json({ success: true, enquiry })
  } catch (error: any) {
    console.error('Enquiry update error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    await prisma.enquiry.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Enquiry delete error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
