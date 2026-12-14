import { prisma } from '@/lib/prisma'
import { BehindTempleClient } from '@/components/temple/behind-temple-client'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Detrás de Temple',
  description: 'El equipo de Temple Estates: experiencia, formación internacional y criterio en la Costa del Sol.',
  alternates: { languages: { en: '/behind-temple', es: '/es/behind-temple' } },
}

export default async function BehindTemplePageEs() {
  const members = await prisma.teamMember.findMany({ orderBy: { displayOrder: 'asc' } })
  return (
    <BehindTempleClient
      members={(members ?? []).map((m: any) => ({ id: m?.id ?? '', name: m?.name ?? '', role: m?.role ?? '', email: m?.email ?? null, photoUrl: m?.photoUrl ?? '' }))}
      locale="es"
    />
  )
}
