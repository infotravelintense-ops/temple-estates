export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getFileUrl } from '@/lib/s3'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const { cloud_storage_path } = await request.json()
    if (!cloud_storage_path) return NextResponse.json({ error: 'cloud_storage_path requerido' }, { status: 400 })
    const url = await getFileUrl(cloud_storage_path, 'video/mp4', true)
    return NextResponse.json({ url })
  } catch (error: any) {
    console.error('Video URL error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
