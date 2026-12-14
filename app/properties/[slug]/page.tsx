import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { PropertyDetailClient } from '@/components/temple/property-detail-client'
import { PropertySchema } from '@/components/temple/structured-data'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const property = await prisma.property.findUnique({ where: { slug }, select: { name: true, municipality: true, description: true } })
  if (!property) return { title: 'Property Not Found' }
  const baseUrl = process.env.NEXTAUTH_URL ?? 'https://temple-estates.com'
  return {
    title: property.name,
    description: `${property.name} — ${property.municipality} · Costa del Sol · Spain. Represented by Temple Estates.`,
    alternates: {
      canonical: `${baseUrl}/properties/${slug}`,
      languages: {
        en: `${baseUrl}/properties/${slug}`,
        es: `${baseUrl}/es/properties/${slug}`,
      },
    },
  }
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const property = await prisma.property.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { displayOrder: 'asc' } },
      floorPlans: { orderBy: { displayOrder: 'asc' } },
    },
  })

  if (!property || !property.published) return notFound()

  // Get all published property slugs for prev/next navigation
  const allSlugs = await prisma.property.findMany({
    where: { published: true },
    select: { slug: true, name: true },
    orderBy: { displayOrder: 'asc' },
  })
  const currentIdx = allSlugs.findIndex((p: any) => p?.slug === slug)
  const prevProperty = currentIdx > 0 ? allSlugs[currentIdx - 1] : null
  const nextProperty = currentIdx < allSlugs.length - 1 ? allSlugs[currentIdx + 1] : null

  const primaryImage = (property.images ?? []).find((img: any) => img?.isPrimary) ?? property.images?.[0]

  const data = {
    id: property.id,
    name: property.name ?? '',
    slug: property.slug ?? '',
    municipality: property.municipality ?? '',
    location: property.location ?? '',
    price: property.price ?? null,
    bedrooms: property.bedrooms ?? null,
    bathrooms: property.bathrooms ?? null,
    builtArea: property.builtArea ?? null,
    plotSize: property.plotSize ?? null,
    description: property.description ?? null,
    descriptionEs: property.descriptionEs ?? null,
    features: property.features ?? null,
    featuresEs: property.featuresEs ?? null,
    videoUrl: property.videoUrl ?? null,
    images: (property.images ?? []).map((img: any) => ({
      id: img?.id ?? '',
      url: img?.url ?? '',
      alt: img?.alt ?? property.name,
      isPrimary: img?.isPrimary ?? false,
    })),
    floorPlans: (property.floorPlans ?? []).map((fp: any) => ({
      id: fp?.id ?? '',
      url: fp?.url ?? '',
      label: fp?.label ?? '',
    })),
  }

  return (
    <>
      <PropertySchema
        property={{
          name: property.name ?? '',
          municipality: property.municipality ?? '',
          price: property.price,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          builtArea: property.builtArea,
          description: property.description,
          imageUrl: primaryImage?.url,
        }}
      />
      <PropertyDetailClient
        property={data}
        locale="en"
        prevProperty={prevProperty ? { slug: prevProperty.slug, name: prevProperty.name } : null}
        nextProperty={nextProperty ? { slug: nextProperty.slug, name: nextProperty.name } : null}
      />
    </>
  )
}
