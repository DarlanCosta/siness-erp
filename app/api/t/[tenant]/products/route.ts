import { requirePermission } from '@/lib/auth-helpers'
import { prisma } from '@/lib/prisma'
import { handleApiError, successResponse } from '@/lib/responses'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { productCreateSchema } from '@/lib/validators'
import { Prisma } from '@prisma/client'
import { NextRequest } from 'next/server'

// GET /api/t/[tenant]/products - List products
export async function GET(request: NextRequest) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'read')

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const isActive = searchParams.get('isActive')

    const skip = (page - 1) * limit

    const where: Prisma.ProductWhereInput = {
      tenantId: tenant.id,
      ...(isActive !== null && { isActive: isActive === 'true' }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])

    return successResponse({
      data: products,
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

// POST /api/t/[tenant]/products - Create product
export async function POST(request: NextRequest) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'write')

    const body = await request.json()
    const validated = productCreateSchema.parse(body)

    const product = await prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: validated.name,
        sku: validated.sku,
        description: validated.description || null,
        price: validated.price,
        currency: validated.currency,
        isActive: validated.isActive,
      },
    })

    return successResponse(product, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
