import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headersList = await headers()
  const host = headersList.get('x-forwarded-host') ?? process.env.NEXTAUTH_URL?.replace(/^https?:\/\//, '') ?? 'temple-estates.com'
  const baseUrl = `https://${host}`

  const properties = await prisma.property.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  })

  const staticPages = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1.0 },
    { url: `${baseUrl}/properties`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${baseUrl}/behind-temple`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/enquiries`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/es`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${baseUrl}/es/properties`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 },
  ]

  const propertyPages = (properties ?? []).flatMap((p: any) => [
    {
      url: `${baseUrl}/properties/${p?.slug}`,
      lastModified: p?.updatedAt ?? new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/es/properties/${p?.slug}`,
      lastModified: p?.updatedAt ?? new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    },
  ])

  const esStaticPages = [
    { url: `${baseUrl}/es/behind-temple`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.6 },
    { url: `${baseUrl}/es/enquiries`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.6 },
  ]

  const legalPages = [
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/legal`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/cookies`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/es/privacy`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.2 },
    { url: `${baseUrl}/es/legal`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.2 },
    { url: `${baseUrl}/es/cookies`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.2 },
  ]

  return [...staticPages, ...esStaticPages, ...propertyPages, ...legalPages]
}
