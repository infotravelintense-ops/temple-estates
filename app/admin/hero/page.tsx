import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AdminHeroClient } from '@/components/admin/admin-hero'

export const dynamic = 'force-dynamic'

export default async function AdminHeroPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const slides = await prisma.heroSlide.findMany({ orderBy: { displayOrder: 'asc' } })
  const properties = await prisma.property.findMany({
    where: { published: true },
    orderBy: { displayOrder: 'asc' },
    select: { id: true, name: true, images: { orderBy: { isPrimary: 'desc' }, take: 1, select: { url: true } } },
  })

  const data = (slides ?? []).map((s: any) => ({
    id: s?.id ?? '', imageUrl: s?.imageUrl ?? '', videoUrl: s?.videoUrl ?? null,
    propertyId: s?.propertyId ?? null, displayOrder: s?.displayOrder ?? 0, active: s?.active ?? true,
  }))

  return <AdminHeroClient slides={data} properties={(properties ?? []).map((p: any) => ({ id: p?.id ?? '', name: p?.name ?? '', imageUrl: p?.images?.[0]?.url ?? '' }))} />
}
