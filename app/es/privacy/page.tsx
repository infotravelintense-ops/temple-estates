import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Política de Privacidad | Temple Estates' }

export default async function PrivacyPageEs() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.privacy' } })
  const content = text?.textEs || 'Texto legal pendiente — será proporcionado por Temple Estates.'
  return <LegalPageClient title="POLÍTICA DE PRIVACIDAD" content={content} locale="es" />
}
