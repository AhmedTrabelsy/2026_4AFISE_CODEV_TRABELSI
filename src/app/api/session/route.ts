import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getProfile } from '@/lib/server/storage'
import { SESSION_COOKIE } from '@/lib/server/session'

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
}

export async function GET() {
  const id = cookies().get(SESSION_COOKIE)?.value
  if (!id) return NextResponse.json({ profile: null })
  const profile = await getProfile(id)
  return NextResponse.json({ profile })
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json()
    const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
    const id = typeof data.profileId === 'string' ? data.profileId : ''
    if (!id) return NextResponse.json({ error: 'profileId requis' }, { status: 400 })
    const profile = await getProfile(id)
    if (!profile) return NextResponse.json({ error: 'Profil introuvable' }, { status: 404 })
    cookies().set(SESSION_COOKIE, profile.id, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 365 })
    return NextResponse.json({ profile })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erreur'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE() {
  cookies().set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 })
  return NextResponse.json({ ok: true })
}
