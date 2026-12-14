import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Cookies Policy | Temple Estates' }

export default async function CookiesPage() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.cookies' } })
  const content = text?.textEn || 'Legal text pending — to be provided by Temple Estates.'
  return <LegalPageClient title="COOKIES POLICY" content={content} locale="en" />
}
