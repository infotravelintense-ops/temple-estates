import { EnquiriesPageClient } from '@/components/temple/enquiries-page-client'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Enquiries',
  description: 'Contact Temple Estates for property enquiries on the Costa del Sol.',
}

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ agent?: string }> }) {
  const { agent } = await searchParams
  let agentName: string | undefined
  let agentId: string | undefined
  if (agent) {
    const m = await prisma.teamMember.findUnique({ where: { id: agent } })
    if (m?.email) { agentName = m.name; agentId = m.id }
  }
  return <EnquiriesPageClient locale="en" agentName={agentName} agentId={agentId} />
}
