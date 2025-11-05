import { headers } from 'next/headers'
import { getTenantBySlug } from './tenancy'
import { ApiError } from './responses'

export async function getTenantFromRequest() {
  const headersList = headers()
  const tenantSlug = headersList.get('x-tenant-slug')

  if (!tenantSlug) {
    throw new ApiError(400, 'Tenant slug not found in request')
  }

  const tenant = await getTenantBySlug(tenantSlug)

  if (!tenant) {
    throw new ApiError(404, 'Tenant not found')
  }

  return tenant
}
