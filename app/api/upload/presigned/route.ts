export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { generatePresignedUploadUrl } from '@/lib/s3'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { fileName, contentType, isPublic } = await request.json()
    if (!fileName || !contentType) {
      return NextResponse.json({ error: 'fileName and contentType required' }, { status: 400 })
    }
    const result = await generatePresignedUploadUrl(fileName, contentType, isPublic ?? true)
    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Presigned URL error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
