import Link from 'next/link'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  searchParams: { page?: string; search?: string }
  params: { tenant: string }
}

export default async function PeoplePage({ searchParams, params }: Props) {
  const tenant = await getTenantFromRequest()
  const page = Number(searchParams.page) || 1
  const limit = 10
  const skip = (page - 1) * limit

  const [people, total] = await Promise.all([
    prisma.person.findMany({
      where: { tenantId: tenant.id },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.person.count({ where: { tenantId: tenant.id } }),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pessoas</h1>
          <p className="text-muted-foreground">
            Gerencie pessoas físicas e jurídicas
          </p>
        </div>
        <Button asChild>
          <Link href={`/t/${params.tenant}/people/new`}>Adicionar Pessoa</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Pessoas</CardTitle>
        </CardHeader>
        <CardContent>
          {people.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              Nenhuma pessoa cadastrada ainda.
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>CPF/CNPJ</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {people.map((person) => (
                    <TableRow key={person.id}>
                      <TableCell>
                        {person.type === 'INDIVIDUAL'
                          ? 'Pessoa Física'
                          : 'Pessoa Jurídica'}
                      </TableCell>
                      <TableCell>
                        {person.fullName || person.companyName}
                      </TableCell>
                      <TableCell>{person.cpf || person.cnpj}</TableCell>
                      <TableCell>{person.email || '-'}</TableCell>
                      <TableCell>{person.phone || '-'}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link
                            href={`/t/${params.tenant}/people/${person.id}`}
                          >
                            Ver
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Página {page} de {totalPages}
                  </div>
                  <div className="flex gap-2">
                    {page > 1 && (
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/t/${params.tenant}/people?page=${page - 1}`}
                        >
                          Anterior
                        </Link>
                      </Button>
                    )}
                    {page < totalPages && (
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/t/${params.tenant}/people?page=${page + 1}`}
                        >
                          Próxima
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
