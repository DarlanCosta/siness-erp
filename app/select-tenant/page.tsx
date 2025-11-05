import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { getUserTenants } from '@/lib/tenancy'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function SelectTenantPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/sign-in')
  }

  const tenants = await getUserTenants(session.user.id)

  if (tenants.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Nenhuma empresa encontrada</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">
              Você não está associado a nenhuma empresa ainda.
            </p>
            <Button asChild>
              <Link href="/sign-up">Criar nova empresa</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // If user has only one tenant, redirect directly
  if (tenants.length === 1) {
    redirect(`/t/${tenants[0].slug}/dashboard`)
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Selecione uma empresa</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {tenants.map((tenant) => (
            <Link key={tenant.id} href={`/t/${tenant.slug}/dashboard`}>
              <div className="rounded-lg border p-4 hover:bg-accent">
                <div className="font-semibold">{tenant.name}</div>
                <div className="text-sm text-muted-foreground">
                  Papel: {tenant.role === 'ADMIN' ? 'Administrador' : 'Usuário'}
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
