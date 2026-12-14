import { prisma } from '@/lib/prisma'
import { BehindTempleClient } from '@/components/temple/behind-temple-client'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Behind Temple',
  description: 'The Temple Estates team brings together experience, international training and judgement honed across European cultures.',
}

export default async function BehindTemplePage() {
  const members = await prisma.teamMember.findMany({
    orderBy: { displayOrder: 'asc' },
  })

  const data = (members ?? []).map((m: any) => ({
    id: m?.id ?? '',
    name: m?.name ?? '',
    role: m?.role ?? '',
    email: m?.email ?? null,
    photoUrl: m?.photoUrl ?? '',
  }))

  return <BehindTempleClient members={data} locale="en" />
}
