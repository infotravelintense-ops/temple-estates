import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AdminEnquiriesClient } from '@/components/admin/admin-enquiries'

export const dynamic = 'force-dynamic'

export default async function AdminEnquiriesPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  const data = (enquiries ?? []).map((e: any) => ({
    id: e?.id ?? '',
    name: e?.name ?? '',
    email: e?.email ?? '',
    telephone: e?.telephone ?? null,
    message: e?.message ?? '',
    propertyName: e?.propertyName ?? null,
    agentName: e?.agentName ?? null,
    status: e?.status ?? 'new',
    createdAt: e?.createdAt?.toISOString?.() ?? new Date().toISOString(),
  }))

  return <AdminEnquiriesClient enquiries={data} />
}
