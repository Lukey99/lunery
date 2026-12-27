import { NextResponse, type NextRequest } from 'next/server'
import { WORKSPACE_COOKIE, isWorkspaceId } from './workspace-cookie'

/**
 * Donne à chaque visiteur un espace privé sans compte : un identifiant aléatoire
 * dans un cookie inaccessible au JavaScript de la page.
 */
export function proxy(request: NextRequest) {
  if (isWorkspaceId(request.cookies.get(WORKSPACE_COOKIE)?.value)) return NextResponse.next()

  const id = crypto.randomUUID()
  request.cookies.set(WORKSPACE_COOKIE, id)
  const response = NextResponse.next({ request: { headers: request.headers } })
  response.cookies.set(WORKSPACE_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    maxAge: 60 * 60 * 24 * 90,
    path: '/',
  })
  return response
}

// Ni les fichiers statiques, ni les invitations : un invité n'a pas besoin d'espace.
export const config = {
  matcher: ['/((?!_next/|img/|i/|icon|apple-icon|manifest|favicon).*)'],
}
