import { claimStallWithCode } from '@/app/auth/actions'
import { logout } from '@/app/auth/actions'

// Shown after admin Google login if they have no stall assigned yet.
// Admin enters the unique stall code given to them by stadium management.
export default async function ClaimStallPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-sm space-y-8">

        <div className="text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-2xl">🔑</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Claim Your Stall
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Enter the unique access code provided by stadium management.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
          <form className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="code">
                Stall Access Code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                required
                placeholder="e.g. STALL-NORTH-001"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-mono text-white placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 uppercase"
                autoComplete="off"
              />
              <p className="mt-2 text-xs text-slate-500">
                Codes are case-insensitive. Contact ops if you don't have yours.
              </p>
            </div>

            <button
              formAction={claimStallWithCode}
              className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              Verify &amp; Claim Stall
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3">
              <p className="text-sm text-red-400">{decodeURIComponent(error)}</p>
            </div>
          )}

          <div className="mt-6 border-t border-slate-800 pt-4">
            <form>
              <button
                formAction={logout}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-400 transition"
              >
                Sign out and use a different account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
