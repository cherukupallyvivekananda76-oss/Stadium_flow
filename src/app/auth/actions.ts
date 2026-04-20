'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { headers } from 'next/headers'

// ─── FAN FLOWS ───────────────────────────────────────────────────

export async function fanSignup(formData: FormData) {
  const supabase = await createClient()

  const { data: signupResponse, error } = await supabase.auth.signUp({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    redirect(`/fan/signup?error=${encodeURIComponent(error.message)}`)
  }

  if (!signupResponse.session) {
    redirect(`/fan/signup?error=${encodeURIComponent('Check your email to confirm your account before logging in.')}`)
  }

  redirect('/fan')
}

export async function fanLogin(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    redirect(`/fan/login?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/fan')
}

// ─── ADMIN GOOGLE OAUTH ───────────────────────────────────────────
// This triggers the Google OAuth flow. The actual session creation
// happens in /auth/callback/route.ts after Google redirects back.

export async function adminGoogleLogin() {
  const supabase = await createClient()
  const headersList = await headers()
  const origin = headersList.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    redirect(`/admin/login?error=${encodeURIComponent(error.message)}`)
  }

  if (data.url) {
    redirect(data.url) // Redirects to Google consent screen
  }
}

// ─── STALL CODE CLAIM ─────────────────────────────────────────────

export async function claimStallWithCode(formData: FormData) {
  const supabase = await createClient()
  const code = (formData.get('code') as string).trim().toUpperCase()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  // Verify the user is actually an admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    await supabase.auth.signOut()
    redirect('/admin/login?error=Unauthorized')
  }

  // Look up the code
  const { data: accessCode } = await supabase
    .from('stall_access_codes')
    .select('id, stall_id, is_claimed, claimed_by')
    .eq('code', code)
    .single()

  if (!accessCode) {
    redirect('/admin/claim-stall?error=Invalid stall code. Please check with stadium management.')
  }

  if (accessCode.is_claimed && accessCode.claimed_by !== user.id) {
    redirect('/admin/claim-stall?error=This stall code has already been claimed by another admin.')
  }

  // All good — mark code as claimed and create assignment
  const { error: updateError } = await supabase
    .from('stall_access_codes')
    .update({ is_claimed: true, claimed_by: user.id })
    .eq('id', accessCode.id)

  if (updateError) {
    redirect('/admin/claim-stall?error=Failed to verify code. Please try again.')
  }

  // Upsert the stall assignment (handles re-claiming after reassignment)
  const { error: assignError } = await supabase
    .from('admin_stall_assignments')
    .upsert({ admin_id: user.id, stall_id: accessCode.stall_id }, { onConflict: 'admin_id' })

  if (assignError) {
    redirect('/admin/claim-stall?error=Failed to assign stall. Please contact support.')
  }

  redirect('/admin/dashboard')
}
// ─── ADMIN ONBOARDING ─────────────────────────────────────────

export async function assignOperationalRole(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const role = (formData.get('operational_role') as string) || 'canteen'

  const { error } = await supabase
    .from('profiles')
    .update({ operational_role: role })
    .eq('id', user.id)

  if (error) {
    redirect(`/admin/(protected)/onboarding/role?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/admin/(protected)/onboarding/stall')
}

export async function confirmStallAssignment(
  stallCode: string,
  stallId: string | number,
  stallName: string
) {
  try {
    const supabase = await createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { error } = await supabase
      .from('admin_stall_assignments')
      .upsert(
        { 
          admin_id: user.id, 
          stall_id: String(stallId),
          stall_name: stallName
        },
        { onConflict: 'admin_id' }
      )

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (err: any) {
    return { error: err?.message || 'Failed to confirm stall assignment' }
  }
}
// ─── SHARED ───────────────────────────────────────────────────────

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
