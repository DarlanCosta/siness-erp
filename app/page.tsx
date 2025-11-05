import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">Siness ERP</h1>
        <p className="mb-8 text-muted-foreground">
          Sistema SaaS Multi-tenant para gestão empresarial
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/sign-in"
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            Entrar
          </Link>
          <Link
            href="/sign-up"
            className="rounded-md border border-input bg-background px-4 py-2 hover:bg-accent hover:text-accent-foreground"
          >
            Cadastrar
          </Link>
        </div>
      </div>
    </div>
  )
}
