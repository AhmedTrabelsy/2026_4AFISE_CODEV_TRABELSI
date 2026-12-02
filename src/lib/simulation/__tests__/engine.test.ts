import { describe, it, expect } from 'vitest'
import { createInitialFarm, advanceDay, plantCrop, harvestField, calculateScores } from '../engine'
import type { Farm } from '../types'

describe('Simulation Engine', () => {
  it('creates an initial farm with 3 fields and treasury', () => {
    const farm = createInitialFarm('Test Farm')
    expect(farm.name).toBe('Test Farm')
    expect(farm.fields).toHaveLength(3)
    expect(farm.treasury).toBe(5000)
    expect(farm.season).toBe('spring')
    expect(farm.year).toBe(1)
  })

  it('advances day and season correctly', () => {
    let farm = createInitialFarm('Test Farm')
    farm = { ...farm, day: 29 } // last day of season
    const next = advanceDay(farm)
    expect(next.day).toBe(0)
    expect(next.season).toBe('summer')
    expect(next.year).toBe(1)
  })

  it('planting a crop deducts treasury and sets crop on field', () => {
    const farm = createInitialFarm('Test Farm')
    const next = plantCrop(farm, 'field-1', 'wheat')
    expect(next.fields[0].crop).not.toBeNull()
    expect(next.fields[0].crop?.variety.id).toBe('wheat')
    expect(next.treasury).toBe(4900) // 5000 - 100 seed cost
  })

  it('planting in incompatible season throws', () => {
    const farm = { ...createInitialFarm('Test Farm'), season: 'winter' }
    expect(() => plantCrop(farm, 'field-1', 'maize')).toThrow()
  })

  it('harvesting a mature crop adds revenue', () => {
    let farm = createInitialFarm('Test Farm')
    farm = plantCrop(farm, 'field-1', 'wheat')
    farm = { ...farm, fields: farm.fields.map((f) =>
      f.id === 'field-1' ? { ...f, crop: { ...f.crop!, growthStage: 100 } } : f
    )}
    const next = harvestField(farm, 'field-1')
    expect(next.fields[0].crop).toBeNull()
    expect(next.treasury).toBeGreaterThan(farm.treasury)
  })

  it('calculates scores in range 0-100', () => {
    const farm = createInitialFarm('Test Farm')
    const scores = calculateScores(farm)
    expect(scores.profit).toBeGreaterThanOrEqual(0)
    expect(scores.profit).toBeLessThanOrEqual(100)
    expect(scores.soilHealth).toBeGreaterThanOrEqual(0)
    expect(scores.soilHealth).toBeLessThanOrEqual(100)
    expect(scores.biodiversity).toBeGreaterThanOrEqual(0)
    expect(scores.biodiversity).toBeLessThanOrEqual(100)
    expect(scores.carbon).toBeGreaterThanOrEqual(0)
    expect(scores.carbon).toBeLessThanOrEqual(100)
  })
})
