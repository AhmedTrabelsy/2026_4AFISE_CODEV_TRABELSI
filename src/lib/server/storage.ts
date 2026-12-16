import { promises as fs } from 'fs'
import path from 'path'
import type { Farm, GameStatus, Season } from '@/lib/simulation/types'
import {
  CHARACTERS,
  DIFFICULTIES,
  type CharacterId,
  type Difficulty,
  type UserProfile,
} from '@/lib/game/profile-types'

export type { CharacterId, Difficulty, UserProfile }

export interface SaveGame {
  profileId: string
  version: 1
  farm: Farm
  savedAt: string
}

function getDataDirs() {
  const baseDir = process.env.TERRE_DATA_DIR || path.join(process.cwd(), 'data')
  return {
    profilesDir: path.join(baseDir, 'profiles'),
    savesDir: path.join(baseDir, 'saves'),
  }
}

async function ensureDirs() {
  const { profilesDir, savesDir } = getDataDirs()
  await fs.mkdir(profilesDir, { recursive: true })
  await fs.mkdir(savesDir, { recursive: true })
  return { profilesDir, savesDir }
}

function safeId(id: string): string {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw new Error('Invalid id')
  return id
}

function profilePath(id: string) {
  return path.join(getDataDirs().profilesDir, safeId(id) + '.json')
}

function savePath(id: string) {
  return path.join(getDataDirs().savesDir, safeId(id) + '.json')
}

export async function listProfiles(): Promise<UserProfile[]> {
  const { profilesDir } = await ensureDirs()
  const files = await fs.readdir(profilesDir)
  const profiles: UserProfile[] = []
  for (const f of files) {
    if (!f.endsWith('.json')) continue
    try {
      const raw = await fs.readFile(path.join(profilesDir, f), 'utf-8')
      profiles.push(JSON.parse(raw) as UserProfile)
    } catch {
      /* ignore broken file */
    }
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

const CHARACTER_IDS = CHARACTERS.map((c) => c.id)
const DIFFICULTY_IDS = DIFFICULTIES.map((d) => d.id)
const VALID_SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']
const VALID_STATUSES: GameStatus[] = ['playing', 'won', 'lost']

function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === 'string' && (CHARACTER_IDS as string[]).includes(value)
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTY_IDS as string[]).includes(value)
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

export async function updateProfile(
  id: string,
  patch: { farmName?: string; characterId?: unknown; difficulty?: unknown }
): Promise<UserProfile> {
  await ensureDirs()
  const existing = await getProfile(id)
  if (!existing) throw new Error('Profil introuvable')

  let nextFarmName = existing.farmName
  if (patch.farmName !== undefined) {
    const trimmed = patch.farmName.trim().slice(0, 40)
    if (!trimmed) throw new Error('Nom de ferme requis')
    nextFarmName = trimmed
  }

  let nextCharacter = existing.characterId
  if (patch.characterId !== undefined) {
    if (!isCharacterId(patch.characterId)) throw new Error('Personnage invalide')
    nextCharacter = patch.characterId
  }

  let nextDifficulty = existing.difficulty
  if (patch.difficulty !== undefined) {
    if (!isDifficulty(patch.difficulty)) throw new Error('Difficulté invalide')
    nextDifficulty = patch.difficulty
  }

  const updated: UserProfile = {
    ...existing,
    farmName: nextFarmName,
    characterId: nextCharacter,
    difficulty: nextDifficulty,
    updatedAt: new Date().toISOString(),
  }
  await fs.writeFile(profilePath(id), JSON.stringify(updated, null, 2), 'utf-8')
  return updated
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

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isFarm(value: unknown): value is Farm {
  if (!value || typeof value !== 'object') return false
  const f = value as Record<string, unknown>
  const missionState = f.missionState as Record<string, unknown> | null | undefined

  return (
    typeof f.id === 'string' &&
    f.id.length > 0 &&
    typeof f.name === 'string' &&
    isFiniteNumber(f.treasury) &&
    typeof f.season === 'string' &&
    (VALID_SEASONS as string[]).includes(f.season) &&
    isFiniteNumber(f.day) &&
    isFiniteNumber(f.year) &&
    Array.isArray(f.fields) &&
    f.fields.length > 0 &&
    Array.isArray(f.livestock) &&
    Array.isArray(f.equipment) &&
    Array.isArray(f.seedBank) &&
    Array.isArray(f.weatherEvents) &&
    typeof f.status === 'string' &&
    (VALID_STATUSES as string[]).includes(f.status) &&
    missionState !== null &&
    typeof missionState === 'object' &&
    Array.isArray(missionState.completed) &&
    isFiniteNumber(f.seasonsElapsed) &&
    isFiniteNumber(f.consecutiveNegativeTreasurySeasons) &&
    isFiniteNumber(f.consecutiveLowSoilSeasons) &&
    isFiniteNumber(f.harvestCount)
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
  try {
    await fs.unlink(savePath(profileId))
  } catch {
    /* ok */
  }
}
