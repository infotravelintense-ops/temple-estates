import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AdminUsersClient } from '@/components/admin/admin-users'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')
  return <AdminUsersClient />
}
