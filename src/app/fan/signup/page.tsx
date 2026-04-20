import { fanSignup } from '@/app/auth/actions'
import Link from 'next/link'

export default async function FanSignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const resolvedParams = await searchParams;
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-slate-200">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold font-outfit text-slate-900">Create Fan Account</h1>
          <p className="mt-2 text-sm text-slate-500">Join StadiumFlow to access your tickets</p>
        </div>

        <form className="flex w-full flex-col gap-4 text-slate-800">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold" htmlFor="email">Email</label>
            <input className="input-field" id="email" name="email" type="email" placeholder="fan@example.com" required />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold" htmlFor="password">Password</label>
            <input className="input-field" id="password" name="password" type="password" required minLength={6} />
          </div>

          <button formAction={fanSignup} className="mt-4 w-full rounded-md bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700">
            Sign Up
          </button>

          {resolvedParams?.error && (
            <p className="mt-2 rounded-md bg-red-50 p-3 text-center text-sm font-medium text-red-600 border border-red-200">
              {resolvedParams.error}
            </p>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account? <Link href="/fan/login" className="text-emerald-600 font-semibold hover:underline">Log In</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
