import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'

// Create the i18n middleware handler
const handleI18nRouting = createIntlMiddleware(routing)

export async function proxy(request: NextRequest) {
  // Step 1: Handle i18n routing first
  const i18nResponse = handleI18nRouting(request)

  // Step 2: Update auth session on the i18n response
  const response = await updateSession(request, i18nResponse)

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder and files with extensions
     */
    '/((?!api|_next/static|_next/image|_next|_vercel|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
