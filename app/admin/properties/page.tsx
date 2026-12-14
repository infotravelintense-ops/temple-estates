import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AdminPropertiesClient } from '@/components/admin/admin-properties'

export const dynamic = 'force-dynamic'

export default async function AdminPropertiesPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const properties = await prisma.property.findMany({
    orderBy: { displayOrder: 'asc' },
    include: { images: { where: { isPrimary: true }, take: 1 } },
  })

  const data = (properties ?? []).map((p: any) => ({
    id: p?.id ?? '', name: p?.name ?? '', slug: p?.slug ?? '',
    municipality: p?.municipality ?? '', published: p?.published ?? false,
    featured: p?.featured ?? false, homeFeatured: p?.homeFeatured ?? false,
    displayOrder: p?.displayOrder ?? 0, heroOrder: p?.heroOrder ?? null,
    homeOrder: p?.homeOrder ?? null,
    imageUrl: p?.images?.[0]?.url ?? null,
  }))

  return <AdminPropertiesClient properties={data} />
}
