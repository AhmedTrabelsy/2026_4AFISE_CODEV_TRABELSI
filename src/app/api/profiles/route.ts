import { NextResponse } from 'next/server'
import { getSessionProfile } from '@/lib/server/session'
import { createProfile, listProfiles, updateProfile } from '@/lib/server/storage'

export async function GET() {
  const profiles = await listProfiles()
  return NextResponse.json({ profiles })
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json()
    const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
    const profile = await createProfile({
      name: typeof data.name === 'string' ? data.name : '',
      farmName: typeof data.farmName === 'string' ? data.farmName : '',
      characterId: data.characterId,
      difficulty: data.difficulty,
    })
    return NextResponse.json({ profile }, { status: 201 })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erreur'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function PATCH(req: Request) {
  const sessionProfile = await getSessionProfile()
  if (!sessionProfile) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })

  try {
    const body: unknown = await req.json()
    const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
    const profile = await updateProfile(sessionProfile.id, {
      farmName: typeof data.farmName === 'string' ? data.farmName : undefined,
      characterId: data.characterId,
      difficulty: data.difficulty,
    })
    return NextResponse.json({ profile })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erreur'
    const status = message === 'Profil introuvable' ? 404 : 400
    return NextResponse.json({ error: message }, { status })
  }
}
