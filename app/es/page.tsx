import { prisma } from '@/lib/prisma'
import { HomeClient } from '@/components/temple/home-client'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Temple Estates — Costa del Sol',
  description: 'Temple Estates representa propiedades de calibre excepcional en la Costa del Sol para una clientela de máxima exigencia.',
  alternates: {
    languages: { en: '/', es: '/es' },
  },
}

export default async function HomePageEs() {
  const heroSlides = await prisma.heroSlide.findMany({
    where: { active: true },
    orderBy: { displayOrder: 'asc' },
  })

  const featuredProperties = await prisma.property.findMany({
    where: { published: true, homeFeatured: true },
    orderBy: { homeOrder: 'asc' },
    include: { images: { where: { isPrimary: true }, take: 1 } },
  })

  const properties = featuredProperties?.length > 0
    ? featuredProperties
    : await prisma.property.findMany({
        where: { published: true },
        orderBy: { displayOrder: 'asc' },
        include: { images: { where: { isPrimary: true }, take: 1 } },
      })

  const teamMembers = await prisma.teamMember.findMany({ orderBy: { displayOrder: 'asc' } })

  const cmsTexts = await prisma.siteText.findMany()
  const cmsMap: Record<string, string> = {}
  for (const ct of cmsTexts ?? []) {
    if (ct?.textEs) cmsMap[ct.key] = ct.textEs
  }

  return (
    <HomeClient
      heroSlides={(heroSlides ?? []).map((s: any) => ({ id: s?.id ?? '', imageUrl: s?.imageUrl ?? '', videoUrl: s?.videoUrl ?? null }))}
      properties={(properties ?? []).map((p: any) => ({ name: p?.name ?? '', slug: p?.slug ?? '', municipality: p?.municipality ?? '', location: p?.location ?? '', imageUrl: p?.images?.[0]?.url ?? '' }))}
      teamMembers={(teamMembers ?? []).map((m: any) => ({ id: m?.id ?? '', name: m?.name ?? '', role: m?.role ?? '', photoUrl: m?.photoUrl ?? '' }))}
      locale="es"
      cmsTexts={cmsMap}
    />
  )
}
