import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function FanLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/fan/login')
  }

  // Double check role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile && profile.role === 'admin') {
    // Punish wandering admins
    redirect('/admin')
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      {children}
    </div>
  )
}
