import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { PropertyEditorClient } from '@/components/admin/property-editor'

export const dynamic = 'force-dynamic'

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const { id } = await params
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      images: { orderBy: { displayOrder: 'asc' } },
      floorPlans: { orderBy: { displayOrder: 'asc' } },
    },
  })

  if (!property) return notFound()

  const data = {
    id: property.id,
    name: property.name ?? '',
    slug: property.slug ?? '',
    municipality: property.municipality ?? '',
    location: property.location ?? '',
    price: property.price ?? '',
    bedrooms: property.bedrooms ?? null,
    bathrooms: property.bathrooms ?? null,
    builtArea: property.builtArea ?? null,
    plotSize: property.plotSize ?? null,
    description: property.description ?? '',
    descriptionEs: property.descriptionEs ?? '',
    features: property.features ?? '',
    featuresEs: property.featuresEs ?? '',
    videoUrl: property.videoUrl ?? '',
    published: property.published,
    featured: property.featured,
    homeFeatured: property.homeFeatured,
    displayOrder: property.displayOrder,
    heroOrder: property.heroOrder ?? null,
    homeOrder: property.homeOrder ?? null,
    images: (property.images ?? []).map((img: any) => ({
      id: img?.id ?? '', url: img?.url ?? '', alt: img?.alt ?? '',
      isPrimary: img?.isPrimary ?? false, displayOrder: img?.displayOrder ?? 0,
    })),
    floorPlans: (property.floorPlans ?? []).map((fp: any) => ({
      id: fp?.id ?? '', url: fp?.url ?? '', label: fp?.label ?? '',
    })),
  }

  return <PropertyEditorClient property={data} />
}
