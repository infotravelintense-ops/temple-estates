export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { initiateMultipartUpload, getPresignedUrlForPart, completeMultipartUpload } from '@/lib/s3'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  try {
    const { action, fileName, contentType, isPublic, cloud_storage_path, uploadId, partNumber, parts } = await request.json()

    if (action === 'initiate') {
      if (!fileName || !contentType) return NextResponse.json({ error: 'fileName y contentType requeridos' }, { status: 400 })
      const result = await initiateMultipartUpload(fileName, contentType, isPublic ?? true)
      return NextResponse.json(result)
    }

    if (action === 'presign-part') {
      if (!cloud_storage_path || !uploadId || !partNumber) return NextResponse.json({ error: 'Parámetros incompletos' }, { status: 400 })
      const url = await getPresignedUrlForPart(cloud_storage_path, uploadId, partNumber)
      return NextResponse.json({ url })
    }

    if (action === 'complete') {
      if (!cloud_storage_path || !uploadId || !parts) return NextResponse.json({ error: 'Parámetros incompletos' }, { status: 400 })
      await completeMultipartUpload(cloud_storage_path, uploadId, parts)
      return NextResponse.json({ success: true, cloud_storage_path })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Multipart upload error:', error)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
