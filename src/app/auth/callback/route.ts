import { createClient } from '@/utils/supabase/server'
import { isAdminEmail } from '@/utils/adminDetection'
import { NextResponse } from 'next/server'

// This route is the mandatory OAuth callback handler.
// Supabase redirects here after Google sign-in with a one-time `code` param.
// We exchange it for a session, check the user's role, and route them correctly.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Determine role: check if email matches admin domains, else default to fan
        const userRole = isAdminEmail(user.email || '') ? 'admin' : 'fan'
        
        // Upsert their profile row (handles both new OAuth users and returning ones)
        // IMPORTANT: DO NOT use ignoreDuplicates - we need to UPDATE the role on every login
        await supabase.from('profiles').upsert({
          id: user.id,
          email: user.email ?? '',
          role: userRole,
        }, { onConflict: 'id' })

        // Fetch their profile to determine routing
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role === 'admin') {
          // Check if they already have a stall assigned
          const { data: assignment } = await supabase
            .from('admin_stall_assignments')
            .select('stall_id')
            .eq('admin_id', user.id)
            .single()

          if (assignment?.stall_id) {
            return NextResponse.redirect(`${origin}/admin/dashboard`)
          } else {
            return NextResponse.redirect(`${origin}/admin/claim-stall`)
          }
        } else {
          // Fan user — send to fan app
          return NextResponse.redirect(`${origin}/fan`)
        }
      }
    }
  }

  // If anything goes wrong, send to error page
  return NextResponse.redirect(`${origin}/admin/login?error=Authentication failed. Please try again.`)
}
