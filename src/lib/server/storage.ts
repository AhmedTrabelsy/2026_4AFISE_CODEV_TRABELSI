import { promises as fs } from 'fs'
import path from 'path'
import type { Farm } from '@/lib/simulation/types'

export type Difficulty = 'easy' | 'normal' | 'hard'
export type CharacterId = 'maraicher' | 'eleveur' | 'polyculture'

export interface UserProfile {
  id: string
  name: string
  farmName: string
  characterId: CharacterId
  difficulty: Difficulty
  createdAt: string
  updatedAt: string
}

export interface SaveGame {
  profileId: string
  version: 1
  farm: Farm
  savedAt: string
}

const DATA_DIR = path.join(process.cwd(), 'data')
const PROFILES_DIR = path.join(DATA_DIR, 'profiles')
const SAVES_DIR = path.join(DATA_DIR, 'saves')

async function ensureDirs() {
  await fs.mkdir(PROFILES_DIR, { recursive: true })
  await fs.mkdir(SAVES_DIR, { recursive: true })
}

function safeId(id: string): string {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw new Error('Invalid id')
  return id
}

function profilePath(id: string) { return path.join(PROFILES_DIR, safeId(id) + '.json') }
function savePath(id: string) { return path.join(SAVES_DIR, safeId(id) + '.json') }

export async function listProfiles(): Promise<UserProfile[]> {
  await ensureDirs()
  const files = await fs.readdir(PROFILES_DIR)
  const profiles: UserProfile[] = []
  for (const f of files) {
    if (!f.endsWith('.json')) continue
    try {
      const raw = await fs.readFile(path.join(PROFILES_DIR, f), 'utf-8')
      profiles.push(JSON.parse(raw) as UserProfile)
    } catch { /* ignore broken file */ }
  }
  profiles.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
  return profiles
}

export async function getProfile(id: string): Promise<UserProfile | null> {
  await ensureDirs()
  try {
    const raw = await fs.readFile(profilePath(id), 'utf-8')
    return JSON.parse(raw) as UserProfile
  } catch {
    return null
  }
}

const CHARACTER_IDS: CharacterId[] = ['maraicher', 'eleveur', 'polyculture']
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard']

function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === 'string' && (CHARACTER_IDS as string[]).includes(value)
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as string[]).includes(value)
}

export async function createProfile(input: {
  name: string
  farmName: string
  characterId: unknown
  difficulty: unknown
}): Promise<UserProfile> {
  await ensureDirs()
  const name = (input.name || '').trim().slice(0, 40)
  const farmName = (input.farmName || '').trim().slice(0, 40)
  if (!name) throw new Error('Nom requis')
  if (!farmName) throw new Error('Nom de ferme requis')
  if (!isCharacterId(input.characterId)) throw new Error('Personnage invalide')
  if (!isDifficulty(input.difficulty)) throw new Error('Difficulté invalide')
  const id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
  const now = new Date().toISOString()
  const profile: UserProfile = {
    id,
    name,
    farmName,
    characterId: input.characterId,
    difficulty: input.difficulty,
    createdAt: now,
    updatedAt: now,
  }
  await fs.writeFile(profilePath(id), JSON.stringify(profile, null, 2), 'utf-8')
  return profile
}

export async function touchProfile(id: string): Promise<void> {
  const p = await getProfile(id)
  if (!p) return
  p.updatedAt = new Date().toISOString()
  await fs.writeFile(profilePath(id), JSON.stringify(p, null, 2), 'utf-8')
}

export async function getSave(profileId: string): Promise<SaveGame | null> {
  await ensureDirs()
  try {
    const raw = await fs.readFile(savePath(profileId), 'utf-8')
    return JSON.parse(raw) as SaveGame
  } catch {
    return null
  }
}

function isFarm(value: unknown): value is Farm {
  if (!value || typeof value !== 'object') return false
  const f = value as Record<string, unknown>
  return (
    typeof f.id === 'string' &&
    f.id.length > 0 &&
    typeof f.name === 'string' &&
    Array.isArray(f.fields) &&
    Array.isArray(f.animals) &&
    Array.isArray(f.buildings) &&
    Array.isArray(f.equipment) &&
    typeof f.bankBalance === 'number' &&
    f.time !== null &&
    typeof f.time === 'object'
  )
}

export async function putSave(profileId: string, farm: unknown): Promise<SaveGame> {
  await ensureDirs()
  const profile = await getProfile(profileId)
  if (!profile) throw new Error('Profil introuvable')
  if (!isFarm(farm)) throw new Error('Sauvegarde invalide')
  const save: SaveGame = { profileId, version: 1, farm, savedAt: new Date().toISOString() }
  await fs.writeFile(savePath(profileId), JSON.stringify(save), 'utf-8')
  await touchProfile(profileId)
  return save
}

export async function deleteSave(profileId: string): Promise<void> {
  await ensureDirs()
  try { await fs.unlink(savePath(profileId)) } catch { /* ok */ }
}
