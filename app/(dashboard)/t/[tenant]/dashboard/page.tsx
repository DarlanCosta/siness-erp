import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { prisma } from '@/lib/prisma'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const tenant = await getTenantFromRequest()

  // Get statistics
  const [peopleCount, productsCount, activeProductsCount] = await Promise.all([
    prisma.person.count({ where: { tenantId: tenant.id } }),
    prisma.product.count({ where: { tenantId: tenant.id } }),
    prisma.product.count({ where: { tenantId: tenant.id, isActive: true } }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Bem-vindo, {session?.user?.name || 'usuário'}!
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Pessoas</CardTitle>
            <CardDescription>Total de pessoas cadastradas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{peopleCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Produtos</CardTitle>
            <CardDescription>Total de produtos cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{productsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Produtos Ativos</CardTitle>
            <CardDescription>Produtos ativos no sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeProductsCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Início Rápido</CardTitle>
          <CardDescription>Ações comuns do sistema</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href={`/t/${tenant.slug}/people/new`}
            className="block rounded-lg border p-4 hover:bg-accent"
          >
            <div className="font-medium">Adicionar Pessoa</div>
            <div className="text-sm text-muted-foreground">
              Cadastrar nova pessoa física ou jurídica
            </div>
          </a>
          <a
            href={`/t/${tenant.slug}/products/new`}
            className="block rounded-lg border p-4 hover:bg-accent"
          >
            <div className="font-medium">Adicionar Produto</div>
            <div className="text-sm text-muted-foreground">
              Cadastrar novo produto no sistema
            </div>
          </a>
        </CardContent>
      </Card>
    </div>
  )
}
