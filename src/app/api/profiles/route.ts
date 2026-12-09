import { NextResponse } from 'next/server'
import { createProfile, listProfiles } from '@/lib/server/storage'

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
      characterId: data.characterId as 'maraicher' | 'eleveur' | 'polyculture',
      difficulty: data.difficulty as 'easy' | 'normal' | 'hard',
    })
    return NextResponse.json({ profile }, { status: 201 })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Erreur'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
