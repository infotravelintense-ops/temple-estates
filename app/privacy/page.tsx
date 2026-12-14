import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Privacy Policy | Temple Estates' }

export default async function PrivacyPage() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.privacy' } })
  const content = text?.textEn || 'Legal text pending — to be provided by Temple Estates.'
  return <LegalPageClient title="PRIVACY POLICY" content={content} locale="en" />
}
