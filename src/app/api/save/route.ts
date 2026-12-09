import { NextResponse } from 'next/server'
import { getSessionProfile } from '@/lib/server/session'
import { deleteSave, getSave, putSave } from '@/lib/server/storage'

export async function GET() {
  const profile = await getSessionProfile()
  if (!profile) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
  const save = await getSave(profile.id)
  return NextResponse.json({ save: save ?? null })
}

export async function PUT(req: Request) {
  const profile = await getSessionProfile()
  if (!profile) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
  try {
    const body: unknown = await req.json()
    const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
    const farm = data.farm
    const save = await putSave(profile.id, farm)
    return NextResponse.json({ save: { profileId: save.profileId, version: save.version, savedAt: save.savedAt } })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erreur'
    const status = message === 'Profil introuvable' ? 404 : 400
    return NextResponse.json({ error: message }, { status })
  }
}

export async function DELETE() {
  const profile = await getSessionProfile()
  if (!profile) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
  await deleteSave(profile.id)
  return NextResponse.json({ ok: true })
}
