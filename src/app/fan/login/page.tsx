import { fanLogin } from '@/app/auth/actions'
import Link from 'next/link'

export default async function FanLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const resolvedParams = await searchParams;
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-0 p-4">
      <div className="w-full max-w-md rounded-2xl bg-surface-1 p-8 shadow-lg border border-glass-border">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold font-outfit text-text-primary">Fan Login</h1>
          <p className="mt-2 text-sm text-text-secondary">Welcome back to StadiumFlow</p>
        </div>

        <form className="flex w-full flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-text-muted" htmlFor="email">Email</label>
            <input className="input-field" id="email" name="email" type="email" required />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-text-muted" htmlFor="password">Password</label>
            <input className="input-field" id="password" name="password" type="password" required />
          </div>

          <button formAction={fanLogin} className="mt-4 w-full rounded-md bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700">
            Log In
          </button>

          {resolvedParams?.error && (
            <p className="mt-2 rounded-md bg-red-500/10 p-3 text-center text-sm font-medium text-red-400 border border-red-500/20">
              {resolvedParams.error}
            </p>
          )}

          <p className="mt-6 text-center text-sm text-text-secondary">
            Don't have an account? <Link href="/fan/signup" className="text-emerald-400 font-semibold hover:underline">Sign Up</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
