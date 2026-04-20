import { assignOperationalRole } from '@/app/auth/actions'

export default function AdminRoleSelection() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 p-4 font-inter text-slate-100">
      <div className="w-full max-w-lg text-center mb-8">
        <h1 className="text-3xl font-bold font-outfit mb-2">Welcome to Operations</h1>
        <p className="text-slate-400">Please select your assigned operational role.</p>
      </div>

      <div className="w-full max-w-lg bg-slate-800 rounded-2xl border border-slate-700 p-8 shadow-2xl">
        <form className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4">
            
            <label className="relative flex cursor-pointer rounded-xl border border-slate-600 bg-slate-700 p-4 shadow-sm hover:border-emerald-500 hover:bg-slate-700/80 focus-within:ring-2 focus-within:ring-emerald-500">
              <input type="radio" name="operational_role" value="canteen" className="sr-only" required defaultChecked />
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    🍔
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-white">Food & Beverage</span>
                    <span className="text-sm text-slate-400">Manage menus, orders, and stalls</span>
                  </div>
                </div>
                <div className="text-emerald-500">✓</div>
              </div>
            </label>

            <label className="relative flex cursor-not-allowed opacity-50 rounded-xl border border-slate-700 bg-slate-800 p-4">
              <input type="radio" name="operational_role" value="gate" className="sr-only" disabled />
              <div className="flex w-full items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-700 text-slate-400">🎟️</div>
                <div className="flex flex-col">
                  <span className="font-bold text-white">Gate Operations (Coming Soon)</span>
                  <span className="text-sm text-slate-400">Ticket scanning and entry management</span>
                </div>
              </div>
            </label>

          </div>

          <button formAction={assignOperationalRole} className="w-full rounded-md bg-emerald-600 px-4 py-4 text-sm font-bold text-white transition hover:bg-emerald-700">
            Confirm Assignment
          </button>
        </form>
      </div>
    </div>
  )
}
