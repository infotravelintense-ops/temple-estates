export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { getFileUrl, deleteFile } from '@/lib/s3'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { propertyId, cloudStoragePath, isPublic } = await request.json()
    if (!propertyId || !cloudStoragePath) {
      return NextResponse.json({ error: 'propertyId and cloudStoragePath required' }, { status: 400 })
    }

    const url = await getFileUrl(cloudStoragePath, 'image/jpeg', isPublic ?? true)

    const image = await prisma.propertyImage.create({
      data: {
        propertyId,
        cloudStoragePath,
        isPublic: isPublic ?? true,
        url,
        alt: '',
        isPrimary: false,
      },
    })

    return NextResponse.json({ success: true, image })
  } catch (error: any) {
    console.error('Image create error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    const image = await prisma.propertyImage.findUnique({ where: { id } })
    if (image?.cloudStoragePath) {
      try { await deleteFile(image.cloudStoragePath) } catch { /* ignore S3 errors */ }
    }

    await prisma.propertyImage.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Image delete error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id, propertyId, isPrimary } = await request.json()
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    if (isPrimary && propertyId) {
      // Unset all other primaries for this property
      await prisma.propertyImage.updateMany({
        where: { propertyId, isPrimary: true },
        data: { isPrimary: false },
      })
    }

    const image = await prisma.propertyImage.update({
      where: { id },
      data: { isPrimary: isPrimary ?? false },
    })

    return NextResponse.json({ success: true, image })
  } catch (error: any) {
    console.error('Image update error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
