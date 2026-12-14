import { prisma } from '@/lib/prisma'
import { PropertiesClient } from '@/components/temple/properties-client'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Properties',
  description: 'Properties of outstanding calibre on the Costa del Sol, represented by Temple Estates.',
}

export default async function PropertiesPage() {
  const properties = await prisma.property.findMany({
    where: { published: true },
    orderBy: { displayOrder: 'asc' },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  })

  const data = (properties ?? []).map((p: any) => ({
    name: p?.name ?? '',
    slug: p?.slug ?? '',
    municipality: p?.municipality ?? '',
    location: p?.location ?? '',
    imageUrl: p?.images?.[0]?.url ?? '',
    price: p?.price ?? null,
    bedrooms: p?.bedrooms ?? null,
    bathrooms: p?.bathrooms ?? null,
    builtArea: p?.builtArea ?? null,
  }))

  return <PropertiesClient properties={data} locale="en" />
}
