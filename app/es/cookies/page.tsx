import { prisma } from '@/lib/prisma'
import { LegalPageClient } from '@/components/temple/legal-page-client'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Política de Cookies | Temple Estates' }

export default async function CookiesPageEs() {
  const text = await prisma.siteText.findUnique({ where: { key: 'legal.cookies' } })
  const content = text?.textEs || 'Texto legal pendiente — será proporcionado por Temple Estates.'
  return <LegalPageClient title="POLÍTICA DE COOKIES" content={content} locale="es" />
}
