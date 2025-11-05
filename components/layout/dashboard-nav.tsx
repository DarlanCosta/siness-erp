'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface NavItem {
  title: string
  href: string
}

interface DashboardNavProps {
  tenantSlug: string
}

export function DashboardNav({ tenantSlug }: DashboardNavProps) {
  const pathname = usePathname()

  const items: NavItem[] = [
    {
      title: 'Dashboard',
      href: `/t/${tenantSlug}/dashboard`,
    },
    {
      title: 'Pessoas',
      href: `/t/${tenantSlug}/people`,
    },
    {
      title: 'Produtos',
      href: `/t/${tenantSlug}/products`,
    },
  ]

  return (
    <nav className="flex space-x-6">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'text-sm font-medium transition-colors hover:text-primary',
            pathname === item.href
              ? 'text-foreground'
              : 'text-muted-foreground'
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  )
}
