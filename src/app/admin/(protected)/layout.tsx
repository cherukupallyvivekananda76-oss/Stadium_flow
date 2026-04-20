import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import React from 'react'

// Layout guard for all protected admin routes (dashboard, etc.)
// Validates: authenticated + is admin + has stall assigned
export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/admin/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    // Not an admin — boot them out completely
    await supabase.auth.signOut()
    redirect('/admin/login?error=You do not have admin access.')
  }

  // Check stall assignment
  const { data: assignment } = await supabase
    .from('admin_stall_assignments')
    .select('stall_id')
    .eq('admin_id', user.id)
    .single()

  if (!assignment) {
    redirect('/admin/claim-stall')
  }

  return <>{children}</>
}
