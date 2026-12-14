import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AdminTextsClient } from '@/components/admin/admin-texts'

export const dynamic = 'force-dynamic'

export default async function AdminTextsPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')
  return <AdminTextsClient />
}
