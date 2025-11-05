import { getToken } from 'next-auth/jwt'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  const { pathname } = request.nextUrl

  // Public routes - allow access
  const publicRoutes = ['/sign-in', '/sign-up', '/api/auth']
  if (
    publicRoutes.some((route) => pathname.startsWith(route)) ||
    pathname === '/'
  ) {
    return NextResponse.next()
  }

  // Protected routes - require authentication
  if (!token) {
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Extract tenant slug from path
  const tenantMatch = pathname.match(/^\/t\/([^\/]+)/)
  if (tenantMatch) {
    const tenantSlug = tenantMatch[1]

    // Add tenant slug to headers for use in API routes and pages
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-tenant-slug', tenantSlug)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }

  // If trying to access tenant route without tenant slug, redirect to tenant selection
  if (pathname.startsWith('/t/')) {
    return NextResponse.redirect(new URL('/select-tenant', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
  ],
}
