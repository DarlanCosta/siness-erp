import { signOut } from 'next-auth/react'
import { DashboardNav } from './dashboard-nav'
import { Button } from '@/components/ui/button'

interface DashboardHeaderProps {
  tenantName: string
  tenantSlug: string
  userName?: string | null
  userRole: string
}

export function DashboardHeader({
  tenantName,
  tenantSlug,
  userName,
  userRole,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <div>
            <h2 className="text-lg font-semibold">{tenantName}</h2>
            <p className="text-xs text-muted-foreground">
              {userRole === 'ADMIN' ? 'Administrador' : 'Usuário'}
            </p>
          </div>
          <DashboardNav tenantSlug={tenantSlug} />
        </div>
        <div className="flex items-center gap-4">
          {userName && (
            <span className="text-sm text-muted-foreground">{userName}</span>
          )}
          <Button variant="outline" size="sm" asChild>
            <a href="/api/auth/signout">Sair</a>
          </Button>
        </div>
      </div>
    </header>
  )
}
