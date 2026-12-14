import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AdminDashboardClient } from '@/components/admin/admin-dashboard'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const [propertyCount, enquiryCount, newEnquiryCount, userCount] = await Promise.all([
    prisma.property.count(),
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: 'new' } }),
    prisma.user.count(),
  ])

  return (
    <AdminDashboardClient
      stats={{
        properties: propertyCount ?? 0,
        enquiries: enquiryCount ?? 0,
        newEnquiries: newEnquiryCount ?? 0,
        users: userCount ?? 0,
      }}
    />
  )
}
