import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Public paths: no session required
  const publicPaths = [
    '/',
    '/fan/login',
    '/fan/signup',
    '/admin/login',
    '/admin/claim-stall',
    '/auth/callback', // OAuth redirect handler — must be public
  ]
  const isPublicPage = publicPaths.some(path => 
    request.nextUrl.pathname === path || 
    request.nextUrl.pathname.startsWith('/auth/')
  )

  if (!user && !isPublicPage) {
    // If they hit a secured route, boot to root selector
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // NOTE: Deep role checking (fetching the 'profiles' row) happens in the 
  // respective layout.tsx files (Server Components). The edge middleware just ensures
  // they possess a valid session token before even crossing into the bounded context.

  return supabaseResponse
}
