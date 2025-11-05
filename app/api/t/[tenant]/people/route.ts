import { requirePermission } from '@/lib/auth-helpers'
import { prisma } from '@/lib/prisma'
import { handleApiError, successResponse } from '@/lib/responses'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { personCreateSchema } from '@/lib/validators'
import { Prisma } from '@prisma/client'
import { NextRequest } from 'next/server'

// GET /api/t/[tenant]/people - List people
export async function GET(request: NextRequest) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'read')

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') // INDIVIDUAL or COMPANY

    const skip = (page - 1) * limit

    const where: Prisma.PersonWhereInput = {
      tenantId: tenant.id,
      ...(type && { type: type as any }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { companyName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { cpf: { contains: search } },
          { cnpj: { contains: search } },
        ],
      }),
    }

    const [people, total] = await Promise.all([
      prisma.person.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.person.count({ where }),
    ])

    return successResponse({
      data: people,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/t/[tenant]/people - Create person
export async function POST(request: NextRequest) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'write')

    const body = await request.json()
    const validated = personCreateSchema.parse(body)

    // Prepare data based on type
    const personData: any = {
      tenantId: tenant.id,
      type: validated.type,
      email: validated.email || null,
      phone: validated.phone || null,
      addressLine1: validated.addressLine1 || null,
      addressLine2: validated.addressLine2 || null,
      city: validated.city || null,
      state: validated.state || null,
      postalCode: validated.postalCode || null,
      country: validated.country || 'BR',
    }

    if (validated.type === 'INDIVIDUAL') {
      personData.fullName = validated.fullName
      personData.cpf = validated.cpf
      personData.companyName = null
      personData.cnpj = null
    } else {
      personData.companyName = validated.companyName
      personData.cnpj = validated.cnpj
      personData.fullName = null
      personData.cpf = null
    }

    const person = await prisma.person.create({
      data: personData,
    })

    return successResponse(person, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
