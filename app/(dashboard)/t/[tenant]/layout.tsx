import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { getTenantBySlug } from '@/lib/tenancy'
import { getUserRole } from '@/lib/rbac'
import { DashboardHeader } from '@/components/layout/dashboard-header'

interface TenantLayoutProps {
  children: React.ReactNode
  params: { tenant: string }
}

export default async function TenantLayout({
  children,
  params,
}: TenantLayoutProps) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/sign-in')
  }

  const tenant = await getTenantBySlug(params.tenant)

  if (!tenant) {
    redirect('/select-tenant')
  }

  const role = await getUserRole(session.user.id, tenant.id)

  if (!role) {
    redirect('/select-tenant')
  }

  return (
    <div className="min-h-screen">
      <DashboardHeader
        tenantName={tenant.name}
        tenantSlug={tenant.slug}
        userName={session.user.name}
        userRole={role}
      />
      <main className="container py-6">{children}</main>
    </div>
  )
}
