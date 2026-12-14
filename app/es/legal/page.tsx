import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Aviso Legal | Temple Estates' }

export default async function LegalPageEs() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.terms' } })
  const content = text?.textEs || 'Texto legal pendiente — será proporcionado por Temple Estates.'
  return <LegalPageClient title="AVISO LEGAL" content={content} locale="es" />
}
