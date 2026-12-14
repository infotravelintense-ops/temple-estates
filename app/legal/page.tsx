import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Legal Notice | Temple Estates' }

export default async function LegalPage() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.terms' } })
  const content = text?.textEn || 'Legal text pending — to be provided by Temple Estates.'
  return <LegalPageClient title="LEGAL NOTICE" content={content} locale="en" />
}
