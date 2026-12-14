import { prisma } from '@/lib/prisma'
import { HomeClient } from '@/components/temple/home-client'
import { RealEstateAgentSchema } from '@/components/temple/structured-data'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const heroSlides = await prisma.heroSlide.findMany({
    where: { active: true },
    orderBy: { displayOrder: 'asc' },
  })

  const featuredProperties = await prisma.property.findMany({
    where: { published: true, homeFeatured: true },
    orderBy: { homeOrder: 'asc' },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  })

  // If no home-featured, show all published
  const properties = featuredProperties?.length > 0
    ? featuredProperties
    : await prisma.property.findMany({
        where: { published: true },
        orderBy: { displayOrder: 'asc' },
        include: {
          images: {
            where: { isPrimary: true },
            take: 1,
          },
        },
      })

  const teamMembers = await prisma.teamMember.findMany({
    orderBy: { displayOrder: 'asc' },
  })

  // Fetch CMS texts for overrides
  const cmsTexts = await prisma.siteText.findMany()
  const cmsMap: Record<string, string> = {}
  for (const ct of cmsTexts ?? []) {
    if (ct?.textEn) cmsMap[ct.key] = ct.textEn
  }

  const heroData = (heroSlides ?? []).map((s: any) => ({
    id: s?.id ?? '',
    imageUrl: s?.imageUrl ?? '',
    videoUrl: s?.videoUrl ?? null,
  }))

  const propertiesData = (properties ?? []).map((p: any) => ({
    name: p?.name ?? '',
    slug: p?.slug ?? '',
    municipality: p?.municipality ?? '',
    location: p?.location ?? '',
    imageUrl: p?.images?.[0]?.url ?? '/assets/properties/villa-luxury-mijas-01.png',
  }))

  const teamData = (teamMembers ?? []).map((m: any) => ({
    id: m?.id ?? '',
    name: m?.name ?? '',
    role: m?.role ?? '',
    photoUrl: m?.photoUrl ?? '',
  }))

  return (
    <>
      <RealEstateAgentSchema />
      <HomeClient heroSlides={heroData} properties={propertiesData} teamMembers={teamData} locale="en" cmsTexts={cmsMap} />
    </>
  )
}
