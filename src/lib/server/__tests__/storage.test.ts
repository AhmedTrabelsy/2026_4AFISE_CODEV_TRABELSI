import { mkdtempSync, rmSync } from 'fs'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { advanceDay, createInitialFarm } from '@/lib/simulation'
import {
  createProfile,
  deleteSave,
  getProfile,
  getSave,
  listProfiles,
  putSave,
  updateProfile,
} from '@/lib/server/storage'

describe('server storage (profiles & saves)', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = mkdtempSync(path.join(os.tmpdir(), 'terre-troupeau-test-'))
    process.env.TERRE_DATA_DIR = tempDir
  })

  afterEach(() => {
    delete process.env.TERRE_DATA_DIR
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('creates, lists, retrieves, and updates user profiles', async () => {
    const p1 = await createProfile({
      name: 'Ahmed',
      farmName: 'Ferme des Coteaux',
      characterId: 'polyculture',
      difficulty: 'normal',
    })
    const p2 = await createProfile({
      name: 'Lea',
      farmName: 'Prairie Claire',
      characterId: 'eleveur',
      difficulty: 'easy',
    })

    const profiles = await listProfiles()
    expect(profiles).toHaveLength(2)
    expect(profiles.map((p) => p.id)).toContain(p1.id)
    expect(profiles.map((p) => p.id)).toContain(p2.id)

    const loaded = await getProfile(p1.id)
    expect(loaded?.farmName).toBe('Ferme des Coteaux')

    const updated = await updateProfile(p1.id, {
      farmName: 'Ferme Bio',
      characterId: 'maraicher',
      difficulty: 'hard',
    })
    expect(updated.farmName).toBe('Ferme Bio')
    expect(updated.characterId).toBe('maraicher')
    expect(updated.difficulty).toBe('hard')
  })

  it('persists and isolates real Farm saves across multiple profiles', async () => {
    const p1 = await createProfile({
      name: 'Alice',
      farmName: 'Ferme Nord',
      characterId: 'maraicher',
      difficulty: 'easy',
    })
    const p2 = await createProfile({
      name: 'Bob',
      farmName: 'Ferme Sud',
      characterId: 'eleveur',
      difficulty: 'hard',
    })

    const farm1 = advanceDay(createInitialFarm('Ferme Nord', { startingTreasury: 8000 }))
    const farm2 = createInitialFarm('Ferme Sud', { startingTreasury: 3000 })

    const saved1 = await putSave(p1.id, farm1)
    const saved2 = await putSave(p2.id, farm2)

    expect(saved1.profileId).toBe(p1.id)
    expect(saved2.profileId).toBe(p2.id)

    const loaded1 = await getSave(p1.id)
    const loaded2 = await getSave(p2.id)

    expect(loaded1?.farm.name).toBe('Ferme Nord')
    expect(loaded1?.farm.day).toBe(1)
    expect(loaded1?.farm.treasury).toBe(8000)

    expect(loaded2?.farm.name).toBe('Ferme Sud')
    expect(loaded2?.farm.day).toBe(0)
    expect(loaded2?.farm.treasury).toBe(3000)

    await deleteSave(p1.id)
    expect(await getSave(p1.id)).toBeNull()
    expect(await getSave(p2.id)).not.toBeNull()
  })

  it('rejects malformed or legacy farm payloads', async () => {
    const p = await createProfile({
      name: 'Tester',
      farmName: 'Test Farm',
      characterId: 'polyculture',
      difficulty: 'normal',
    })

    await expect(
      putSave(p.id, {
        id: 'farm-1',
        name: 'Legacy',
        fields: [],
        animals: [],
        buildings: [],
        equipment: [],
        bankBalance: 5000,
        time: { day: 0 },
      })
    ).rejects.toThrow('Sauvegarde invalide')
  })
})
