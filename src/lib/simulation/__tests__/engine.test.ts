import { describe, it, expect } from 'vitest'
import {
  createInitialFarm,
  advanceDay,
  plantCrop,
  harvestField,
  graze,
  movePaddock,
  fertilize,
  irrigate,
  plantCoverCrop,
  removeCoverCrop,
  addHedgerow,
  purchaseEquipment,
  purchaseLivestock,
  calculateScores,
  getWeatherForSeason,
  evaluateMissionsAndStatus,
} from '../engine'
import type { Farm, Field, Season, WeatherEvent } from '../types'

// Helper: advance N days
function advanceDays(farm: Farm, days: number): Farm {
  let f = farm
  for (let i = 0; i < days; i++) {
    f = advanceDay(f)
  }
  return f
}

function getField(farm: Farm, id: string): Field | undefined {
  return farm.fields.find((f) => f.id === id)
}

function farmWithLivestock(): Farm {
  const f = createInitialFarm('Test Farm')
  return {
    ...f,
    livestock: [
      {
        id: 'cow-1',
        species: 'cattle',
        count: 5,
        health: 100,
        currentPaddock: getField(f, 'field-1')!,
        daysInPaddock: 0,
      },
    ],
  }
}

describe('Simulation Engine — M1 Foundation', () => {
  it('creates an initial farm with 3 fields and treasury', () => {
    const farm = createInitialFarm('Test Farm')
    expect(farm.name).toBe('Test Farm')
    expect(farm.fields).toHaveLength(3)
    expect(farm.treasury).toBe(5000)
    expect(farm.season).toBe('spring')
    expect(farm.year).toBe(1)
    expect(farm.livestock).toEqual([])
    expect(farm.weatherEvents).toEqual([])
    // M5.1 gamification: start with basic seed progression and playing status
    expect(farm.status).toBe('playing')
    expect(farm.seedBank).toEqual(['wheat'])
    expect(farm.missionState.completed).toEqual([])
    expect(farm.seasonsElapsed).toBe(0)
    expect(farm.consecutiveNegativeTreasurySeasons).toBe(0)
    expect(farm.consecutiveLowSoilSeasons).toBe(0)
    expect(farm.harvestCount).toBe(0)
  })

  it('advances day and season correctly', () => {
    let farm = createInitialFarm('Test Farm')
    farm = { ...farm, day: 29 } // last day of season
    const next = advanceDay(farm)
    expect(next.day).toBe(0)
    expect(next.season).toBe('summer')
    expect(next.year).toBe(1)
  })

  it('advances year after winter', () => {
    let farm = createInitialFarm('Test Farm')
    farm = { ...farm, season: 'winter', day: 29 }
    const next = advanceDay(farm)
    expect(next.season).toBe('spring')
    expect(next.year).toBe(2)
  })

  it('planting a crop deducts treasury and sets crop on field', () => {
    const farm = createInitialFarm('Test Farm')
    const next = plantCrop(farm, 'field-1', 'wheat')
    expect(next.fields[0].crop).not.toBeNull()
    expect(next.fields[0].crop?.variety.id).toBe('wheat')
    expect(next.treasury).toBe(4900)
  })

  it('planting in incompatible season throws', () => {
    const farm: Farm = { ...createInitialFarm('Test Farm'), season: 'winter', seedBank: ['wheat', 'maize'] }
    expect(() => plantCrop(farm, 'field-1', 'maize')).toThrow()
  })

  it('harvesting a mature crop adds revenue', () => {
    let farm = createInitialFarm('Test Farm')
    farm = plantCrop(farm, 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((f) =>
        f.id === 'field-1' ? { ...f, crop: { ...f.crop!, growthStage: 100 } } : f
      ),
    }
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

  it('is deterministic — same input yields same output', () => {
    const run = () => {
      let farm = plantCrop(createInitialFarm('Test Farm'), 'field-1', 'wheat')
      for (let i = 0; i < 20; i++) farm = advanceDay(farm)
      return harvestField(farm, 'field-1')
    }
    expect(JSON.stringify(run())).toEqual(JSON.stringify(run()))
  })
})

describe('M2 — Soil Nitrogen Cycle', () => {
  it('crop consumes nitrogen each day (higher demand crop ends with less nitrogen)', () => {
    const farm = { ...createInitialFarm('Test Farm'), seedBank: ['wheat', 'maize'] }

    // Same field, same conditions; only variety differs
    const withWheat = advanceDays(plantCrop(farm, 'field-1', 'wheat'), 5) // demand 2
    const withMaize = advanceDays(plantCrop(farm, 'field-1', 'maize'), 5) // demand 4

    expect(getField(withMaize, 'field-1')!.soil.nitrogen).toBeLessThan(
      getField(withWheat, 'field-1')!.soil.nitrogen
    )
  })

  it('legume fixes nitrogen (net gain vs non-fixing crop)', () => {
    const farm = { ...createInitialFarm('Test Farm'), seedBank: ['wheat', 'legume'] }
    const f1Start = getField(farm, 'field-1')!.soil.nitrogen

    // 2 days: avoids nitrogen cap at 100 while still showing fixation effect
    const withLegume = advanceDays(plantCrop(farm, 'field-1', 'legume'), 2)
    const withWheat = advanceDays(plantCrop(farm, 'field-1', 'wheat'), 2)

    expect(getField(withLegume, 'field-1')!.soil.nitrogen).toBeGreaterThan(f1Start)
    expect(getField(withLegume, 'field-1')!.soil.nitrogen).toBeGreaterThan(
      getField(withWheat, 'field-1')!.soil.nitrogen
    )
  })

  it('organic matter mineralization releases nitrogen on fallow fields', () => {
    const farm = createInitialFarm('Test Farm')
    const initialN = getField(farm, 'field-1')!.soil.nitrogen

    const advanced = advanceDays(farm, 5)
    const f2 = getField(advanced, 'field-1')!

    // No crop, no rain: mineralization should add nitrogen from OM
    expect(f2.soil.nitrogen).toBeGreaterThan(initialN)
  })

  it('heavy rain leaches nitrogen compared to no rain', () => {
    const farm = createInitialFarm('Test Farm')

    const farmWithRain: Farm = {
      ...farm,
      season: 'autumn' as Season,
      day: 20,
      weatherEvents: [{ type: 'heavyRain', severity: 80, durationDays: 2, startDay: 20 }],
    }
    const withRain = advanceDay(farmWithRain)
    const nWithRain = getField(withRain, 'field-1')!.soil.nitrogen

    const farmWithoutRain: Farm = {
      ...farm,
      season: 'autumn' as Season,
      day: 20,
      weatherEvents: [],
    }
    const withoutRain = advanceDay(farmWithoutRain)
    const nWithoutRain = getField(withoutRain, 'field-1')!.soil.nitrogen

    expect(nWithRain).toBeLessThan(nWithoutRain)
  })

  it('nitrogen is clamped at 0 and 100', () => {
    // Drain nitrogen: many days of maize (high demand) on a field with low OM
    let farm = {
      ...createInitialFarm('Test Farm'),
      seedBank: ['wheat', 'maize'],
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1'
          ? { ...f, soil: { ...f.soil, nitrogen: 1, organicMatter: 0 } }
          : f
      ),
    }
    farm = plantCrop(farm, 'field-1', 'maize')
    for (let i = 0; i < 30; i++) farm = advanceDay(farm)
    expect(getField(farm, 'field-1')!.soil.nitrogen).toBe(0)

    // Cap at 100: heavy legume fixation
    farm = createInitialFarm('Test Farm')
    farm = {
      ...farm,
      seedBank: ['wheat', 'legume'],
      fields: farm.fields.map((f) =>
        f.id === 'field-1'
          ? { ...f, soil: { ...f.soil, nitrogen: 99, organicMatter: 100 } }
          : f
      ),
    }
    farm = plantCrop(farm, 'field-1', 'legume')
    farm = advanceDay(farm)
    expect(getField(farm, 'field-1')!.soil.nitrogen).toBe(100)
  })
})

describe('M2 — Organic Matter Dynamics', () => {
  it('crop residues add organic matter at harvest', () => {
    let farm = plantCrop(createInitialFarm('Test Farm'), 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((f) =>
        f.id === 'field-1' ? { ...f, crop: { ...f.crop!, growthStage: 100 } } : f
      ),
    }
    const initialOM = getField(farm, 'field-1')!.soil.organicMatter

    const next = harvestField(farm, 'field-1')
    expect(getField(next, 'field-1')!.soil.organicMatter).toBe(initialOM + 5)
  })

  it('cover crops add organic matter each day', () => {
    const farm = createInitialFarm('Test Farm')
    const initialOM = getField(farm, 'field-1')!.soil.organicMatter

    const withCover = advanceDays(plantCoverCrop(farm, 'field-1'), 10)
    expect(getField(withCover, 'field-1')!.soil.organicMatter).toBeGreaterThan(initialOM)
  })

  it('tillage oxidizes organic matter at planting', () => {
    const farm = createInitialFarm('Test Farm')
    const initialOM = getField(farm, 'field-1')!.soil.organicMatter

    const planted = plantCrop(farm, 'field-1', 'wheat')
    expect(getField(planted, 'field-1')!.soil.organicMatter).toBeLessThan(initialOM)
  })

  it('bare fallow loses organic matter slowly', () => {
    const farm = createInitialFarm('Test Farm')
    const initialOM = getField(farm, 'field-1')!.soil.organicMatter

    const advanced = advanceDays(farm, 30)
    expect(getField(advanced, 'field-1')!.soil.organicMatter).toBeLessThan(initialOM)
  })

  it('organic matter is clamped at 0 and 100', () => {
    let farm = createInitialFarm('Test Farm')
    farm = {
      ...farm,
      fields: farm.fields.map((f) => ({ ...f, soil: { ...f.soil, organicMatter: 0 } })),
    }
    // Fallow with OM=0 should not go below 0
    const advanced = advanceDays(farm, 30)
    expect(getField(advanced, 'field-1')!.soil.organicMatter).toBe(0)

    farm = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1'
          ? { ...f, soil: { ...f.soil, organicMatter: 100 } }
          : f
      ),
    }
    const withCover = advanceDays(plantCoverCrop(farm, 'field-1'), 5)
    expect(getField(withCover, 'field-1')!.soil.organicMatter).toBe(100)
  })
})

describe('M2 — Water System', () => {
  it('moisture decreases naturally each day', () => {
    const farm = createInitialFarm('Test Farm')
    const initial = getField(farm, 'field-1')!.soil.moisture

    const advanced = advanceDays(farm, 5)
    expect(getField(advanced, 'field-1')!.soil.moisture).toBeLessThan(initial)
  })

  it('higher organic matter reduces moisture loss', () => {
    const highOM = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1' ? { ...f, soil: { ...f.soil, organicMatter: 80 } } : f
      ),
    }
    const lowOM = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-2' ? { ...f, soil: { ...f.soil, organicMatter: 10 } } : f
      ),
    }

    const highMoisture = getField(advanceDays(highOM, 10), 'field-1')!.soil.moisture
    const lowMoisture = getField(advanceDays(lowOM, 10), 'field-2')!.soil.moisture

    expect(highMoisture).toBeGreaterThan(lowMoisture)
  })

  it('drought causes severe moisture loss', () => {
    const farm = createInitialFarm('Test Farm')
    const farmWithDrought: Farm = {
      ...farm,
      season: 'summer' as Season,
      day: 10,
      weatherEvents: [{ type: 'drought', severity: 60, durationDays: 5, startDay: 10 }],
    }
    const initial = getField(farmWithDrought, 'field-1')!.soil.moisture

    const advanced = advanceDay(farmWithDrought)
    expect(getField(advanced, 'field-1')!.soil.moisture).toBeLessThan(initial - 10)
  })

  it('heavy rain increases moisture', () => {
    const farm = createInitialFarm('Test Farm')
    const farmWithRain: Farm = {
      ...farm,
      season: 'autumn' as Season,
      day: 20,
      weatherEvents: [{ type: 'heavyRain', severity: 50, durationDays: 2, startDay: 20 }],
    }
    const initial = getField(farmWithRain, 'field-1')!.soil.moisture

    const advanced = advanceDay(farmWithRain)
    expect(getField(advanced, 'field-1')!.soil.moisture).toBeGreaterThan(initial)
  })

  it('irrigation increases moisture and costs money', () => {
    const farmWithIrrigation = {
      ...createInitialFarm('Test Farm'),
      equipment: [
        { id: 'tractor', name: 'Tracteur', owned: true, fuelConsumption: 5, compactionImpact: 10, maintenanceCost: 200 },
        { id: 'seeder', name: 'Semeuse', owned: true, fuelConsumption: 2, compactionImpact: 5, maintenanceCost: 100 },
        { id: 'irrigation', name: 'Irrigation', owned: true, fuelConsumption: 3, compactionImpact: 2, maintenanceCost: 150 },
      ],
    }
    const initial = getField(farmWithIrrigation, 'field-1')!.soil.moisture
    const initialTreasury = farmWithIrrigation.treasury

    const irrigated = irrigate(farmWithIrrigation, 'field-1')
    expect(getField(irrigated, 'field-1')!.soil.moisture).toBeGreaterThan(initial)
    expect(irrigated.treasury).toBe(initialTreasury - 30)
  })

  it('irrigation throws when equipment not owned', () => {
    expect(() => irrigate(createInitialFarm('Test Farm'), 'field-1')).toThrow()
  })

  it('moisture is clamped at 0 and 100', () => {
    let farm = createInitialFarm('Test Farm')
    farm = {
      ...farm,
      fields: farm.fields.map((f) => ({ ...f, soil: { ...f.soil, moisture: 0 } })),
    }
    const dry = advanceDays(farm, 10)
    expect(getField(dry, 'field-1')!.soil.moisture).toBe(0)

    farm = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1' ? { ...f, soil: { ...f.soil, moisture: 100 } } : f
      ),
    }
    const withRain: Farm = {
      ...farm,
      season: 'autumn' as Season,
      day: 20,
      weatherEvents: [{ type: 'heavyRain', severity: 50, durationDays: 2, startDay: 20 }],
    }
    const wet = advanceDay(withRain)
    expect(getField(wet, 'field-1')!.soil.moisture).toBe(100)
  })
})

describe('M2 — Weather Events', () => {
  it('frost damages sensitive crops', () => {
    let farm = plantCrop({ ...createInitialFarm('Test Farm'), seedBank: ['wheat', 'maize'] }, 'field-1', 'maize') // frostTolerance 20
    farm = {
      ...farm,
      fields: farm.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, health: 100 } } : fd
      ),
    }
    const farmWithFrost: Farm = {
      ...farm,
      season: 'winter' as Season,
      day: 5,
      weatherEvents: [{ type: 'frost', severity: 80, durationDays: 5, startDay: 5 }],
    }

    const advanced = advanceDay(farmWithFrost)
    expect(getField(advanced, 'field-1')!.crop!.health).toBeLessThan(100)
  })

  it('heatwave reduces crop health, moisture, and increases water stress', () => {
    let farm = plantCrop(createInitialFarm('Test Farm'), 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, health: 100, waterStress: 0 } } : fd
      ),
    }
    const farmWithHeat: Farm = {
      ...farm,
      season: 'summer' as Season,
      day: 15,
      weatherEvents: [{ type: 'heatwave', severity: 60, durationDays: 3, startDay: 15 }],
    }

    const advanced = advanceDay(farmWithHeat)
    const crop = getField(advanced, 'field-1')!.crop!
    const soil = getField(advanced, 'field-1')!.soil

    expect(crop.health).toBeLessThan(100)
    expect(crop.waterStress).toBeGreaterThan(0)
    expect(soil.moisture).toBeLessThan(getField(farmWithHeat, 'field-1')!.soil.moisture)
  })

  it('heavy rain increases compaction', () => {
    const farm = createInitialFarm('Test Farm')
    const farmWithRain: Farm = {
      ...farm,
      season: 'autumn' as Season,
      day: 20,
      weatherEvents: [{ type: 'heavyRain', severity: 50, durationDays: 2, startDay: 20 }],
    }
    const initial = getField(farmWithRain, 'field-1')!.soil.compaction

    const advanced = advanceDay(farmWithRain)
    expect(getField(advanced, 'field-1')!.soil.compaction).toBeGreaterThan(initial)
  })

  it('drought reduces livestock health', () => {
    const farm = farmWithLivestock()
    const farmWithDrought: Farm = {
      ...farm,
      season: 'summer' as Season,
      day: 10,
      weatherEvents: [{ type: 'drought', severity: 60, durationDays: 5, startDay: 10 }],
    }

    const advanced = advanceDay(farmWithDrought)
    expect(advanced.livestock[0].health).toBeLessThan(100)
  })

  it('getWeatherForSeason returns correct events', () => {
    expect(getWeatherForSeason('spring')).toBeNull()
    expect(getWeatherForSeason('summer')?.type).toBe('heatwave')
    expect(getWeatherForSeason('autumn')?.type).toBe('heavyRain')
    expect(getWeatherForSeason('winter')?.type).toBe('frost')
  })

  it('weather events are activated on their start day and expire after duration', () => {
    const farm = {
      ...createInitialFarm('Test Farm'),
      season: 'summer' as Season,
      day: 14, // day before heatwave startDay(15)
    }
    const before = advanceDay(farm) // day 15 — heatwave activates
    expect(before.weatherEvents.some((e) => e.type === 'heatwave')).toBe(true)

    const after = advanceDays(before, 4) // day 19 — heatwave duration 3 days (15-17), expired by day 19
    expect(after.weatherEvents.some((e) => e.type === 'heatwave')).toBe(false)
  })
})

describe('M2 — Rotational Grazing', () => {
  it('grazing adds manure nitrogen and organic matter', () => {
    const farm = farmWithLivestock()
    const f1 = getField(farm, 'field-1')!
    const initialN = f1.soil.nitrogen
    const initialOM = f1.soil.organicMatter

    const grazed = graze(farm, 'cow-1', 'field-1')
    const advanced = advanceDays(grazed, 3)
    const f2 = getField(advanced, 'field-1')!

    expect(f2.soil.nitrogen).toBeGreaterThan(initialN)
    expect(f2.soil.organicMatter).toBeGreaterThan(initialOM)
  })

  it('overgrazing threshold degrades soil and biodiversity', () => {
    const farm = farmWithLivestock()
    const grazed = graze(farm, 'cow-1', 'field-1')

    // Stay beyond threshold (5 days): days 6 and 7 are overgrazing
    const advanced = advanceDays(grazed, 7)
    const f2 = getField(advanced, 'field-1')!
    const fStart = getField(farm, 'field-1')!

    expect(f2.soil.compaction).toBeGreaterThan(fStart.soil.compaction)
    expect(f2.soil.organicMatter).toBeLessThan(fStart.soil.organicMatter)
    expect(f2.biodiversityIndex).toBeLessThan(fStart.biodiversityIndex)
  })

  it('moving paddock resets daysInPaddock', () => {
    const farm = farmWithLivestock()
    const grazed = graze(farm, 'cow-1', 'field-1')
    const advanced = advanceDays(grazed, 3)

    expect(advanced.livestock[0].daysInPaddock).toBe(3)

    const moved = movePaddock(advanced, 'cow-1', 'field-2')
    const animalAfter = moved.livestock.find((a) => a.id === 'cow-1')!

    expect(animalAfter.daysInPaddock).toBe(0)
    expect(animalAfter.currentPaddock?.id).toBe('field-2')
  })

  it('graze and movePaddock are equivalent', () => {
    const farm = farmWithLivestock()
    const a = graze(farm, 'cow-1', 'field-2')
    const b = movePaddock(farm, 'cow-1', 'field-2')
    expect(JSON.stringify(a)).toEqual(JSON.stringify(b))
  })
})

describe('M2 — Biodiversity Dynamics', () => {
  it('monoculture reduces biodiversity', () => {
    let farm = plantCrop(createInitialFarm('Test Farm'), 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, growthStage: 100 } } : fd
      ),
    }
    farm = harvestField(farm, 'field-1')
    const initialBio = getField(farm, 'field-1')!.biodiversityIndex

    farm = plantCrop(farm, 'field-1', 'wheat') // same crop = monoculture
    const advanced = advanceDays(farm, 5)
    expect(getField(advanced, 'field-1')!.biodiversityIndex).toBeLessThan(initialBio)
  })

  it('crop rotation gives biodiversity bonus vs monoculture', () => {
    const base = { ...createInitialFarm('Test Farm'), seedBank: ['wheat', 'legume'] }

    // Monoculture: wheat -> wheat
    let mono = plantCrop(base, 'field-1', 'wheat')
    mono = {
      ...mono,
      fields: mono.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, growthStage: 100 } } : fd
      ),
    }
    mono = harvestField(mono, 'field-1')
    mono = plantCrop(mono, 'field-1', 'wheat')
    const monoBio = getField(advanceDays(mono, 5), 'field-1')!.biodiversityIndex

    // Rotation: wheat -> legume
    let rot = plantCrop(base, 'field-1', 'wheat')
    rot = {
      ...rot,
      fields: rot.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, growthStage: 100 } } : fd
      ),
    }
    rot = harvestField(rot, 'field-1')
    rot = plantCrop(rot, 'field-1', 'legume')
    const rotBio = getField(advanceDays(rot, 5), 'field-1')!.biodiversityIndex

    expect(rotBio).toBeGreaterThan(monoBio)
  })

  it('hedgerows increase biodiversity', () => {
    const farm = createInitialFarm('Test Farm')
    const initialBio = getField(farm, 'field-1')!.biodiversityIndex

    const withHedgerow = advanceDays(addHedgerow(farm, 'field-1'), 5)
    expect(getField(withHedgerow, 'field-1')!.biodiversityIndex).toBeGreaterThan(initialBio)
  })

  it('biodiversity is clamped at 0 and 100', () => {
    let farm = createInitialFarm('Test Farm')
    farm = {
      ...farm,
      fields: farm.fields.map((f) => ({ ...f, biodiversityIndex: 0 })),
    }
    // 1 day is enough to exercise clamping; biodiversity collapse (<10) is a lose trigger now,
    // so we only advance once and confirm clamp + terminal status.
    const advanced = advanceDay(farm)
    expect(getField(advanced, 'field-1')!.biodiversityIndex).toBe(0)
    expect(advanced.status).toBe('lost')

    farm = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1' ? { ...f, biodiversityIndex: 100, hedgerow: true } : f
      ),
    }
    const hedged = advanceDay(addHedgerow(farm, 'field-1'))
    expect(getField(hedged, 'field-1')!.biodiversityIndex).toBe(100)
  })
})

describe('M2 — Carbon Sequestration', () => {
  it('cover crops increase carbon', () => {
    const farm = createInitialFarm('Test Farm')
    const initialCarbon = getField(farm, 'field-1')!.soil.carbon

    const withCover = advanceDays(plantCoverCrop(farm, 'field-1'), 10)
    expect(getField(withCover, 'field-1')!.soil.carbon).toBeGreaterThan(initialCarbon)
  })

  it('overgrazing reduces carbon', () => {
    const farm = farmWithLivestock()
    const grazed = graze(farm, 'cow-1', 'field-1')
    const initialCarbon = getField(grazed, 'field-1')!.soil.carbon

    const advanced = advanceDays(grazed, 7)
    expect(getField(advanced, 'field-1')!.soil.carbon).toBeLessThan(initialCarbon)
  })

  it('bare fallow loses carbon', () => {
    const farm = createInitialFarm('Test Farm')
    const initialCarbon = getField(farm, 'field-1')!.soil.carbon

    const advanced = advanceDays(farm, 30)
    expect(getField(advanced, 'field-1')!.soil.carbon).toBeLessThan(initialCarbon)
  })

  it('carbon is clamped at 0 and 100', () => {
    let farm = createInitialFarm('Test Farm')
    farm = {
      ...farm,
      fields: farm.fields.map((f) => ({ ...f, soil: { ...f.soil, carbon: 0 } })),
    }
    const advanced = advanceDays(farm, 30)
    expect(getField(advanced, 'field-1')!.soil.carbon).toBe(0)

    farm = {
      ...createInitialFarm('Test Farm'),
      fields: createInitialFarm('Test Farm').fields.map((f) =>
        f.id === 'field-1' ? { ...f, soil: { ...f.soil, carbon: 100 } } : f
      ),
    }
    const covered = advanceDays(plantCoverCrop(farm, 'field-1'), 5)
    expect(getField(covered, 'field-1')!.soil.carbon).toBe(100)
  })
})

describe('M2 — Player Actions', () => {
  it('fertilize adds nitrogen, costs money, reduces biodiversity (synthetic)', () => {
    const farm = { ...createInitialFarm('Test Farm'), treasury: 1000 }
    const f1 = getField(farm, 'field-1')!
    const initialN = f1.soil.nitrogen
    const initialBio = f1.biodiversityIndex

    const fertilized = fertilize(farm, 'field-1', 'synthetic')

    expect(getField(fertilized, 'field-1')!.soil.nitrogen).toBeGreaterThan(initialN)
    expect(fertilized.treasury).toBe(farm.treasury - 80)
    expect(getField(fertilized, 'field-1')!.biodiversityIndex).toBeLessThan(initialBio)
  })

  it('fertilize organic adds nitrogen and organic matter', () => {
    const farm = { ...createInitialFarm('Test Farm'), treasury: 1000 }
    const f1 = getField(farm, 'field-1')!
    const initialN = f1.soil.nitrogen
    const initialOM = f1.soil.organicMatter

    const fertilized = fertilize(farm, 'field-1', 'organic')

    expect(getField(fertilized, 'field-1')!.soil.nitrogen).toBeGreaterThan(initialN)
    expect(getField(fertilized, 'field-1')!.soil.organicMatter).toBeGreaterThan(initialOM)
    expect(fertilized.treasury).toBe(farm.treasury - 120)
  })

  it('fertilize throws without tractor', () => {
    const farm = {
      ...createInitialFarm('Test Farm'),
      equipment: createInitialFarm('Test Farm').equipment.map((e) =>
        e.id === 'tractor' ? { ...e, owned: false } : e
      ),
    }
    expect(() => fertilize(farm, 'field-1', 'synthetic')).toThrow()
  })

  it('plantCoverCrop and removeCoverCrop toggle cover crop', () => {
    const farm = createInitialFarm('Test Farm')
    expect(getField(farm, 'field-1')!.coverCrop).toBeUndefined()

    const withCover = plantCoverCrop(farm, 'field-1')
    expect(getField(withCover, 'field-1')!.coverCrop).toBe(true)

    const without = removeCoverCrop(withCover, 'field-1')
    expect(getField(without, 'field-1')!.coverCrop).toBe(false)
  })

  it('plantCoverCrop throws when field has a cash crop', () => {
    let farm = plantCrop(createInitialFarm('Test Farm'), 'field-1', 'wheat')
    expect(() => plantCoverCrop(farm, 'field-1')).toThrow()
  })

  it('addHedgerow sets hedgerow flag', () => {
    const farm = createInitialFarm('Test Farm')
    expect(getField(farm, 'field-1')!.hedgerow).toBeUndefined()

    const withHedge = addHedgerow(farm, 'field-1')
    expect(getField(withHedge, 'field-1')!.hedgerow).toBe(true)
  })
})

describe('M5.0 — Economy guards and purchases', () => {
  it('plantCrop throws when treasury is too low', () => {
    const farm = { ...createInitialFarm('Test Farm'), treasury: 99 }
    expect(() => plantCrop(farm, 'field-1', 'wheat')).toThrow('Not enough treasury to plant (100€)')
  })

  it('irrigate throws when treasury is too low', () => {
    const farm = {
      ...createInitialFarm('Test Farm'),
      treasury: 29,
      equipment: createInitialFarm('Test Farm').equipment.map((e) =>
        e.id === 'irrigation' ? { ...e, owned: true } : e
      ),
    }
    expect(() => irrigate(farm, 'field-1')).toThrow('Not enough treasury to irrigate (30€)')
  })

  it('purchaseEquipment buys irrigation and deducts treasury', () => {
    const farm = createInitialFarm('Test Farm')
    const next = purchaseEquipment(farm, 'irrigation')
    const irrigation = next.equipment.find((e) => e.id === 'irrigation')!

    expect(irrigation.owned).toBe(true)
    expect(next.treasury).toBe(farm.treasury - 500)
    expect(farm.equipment.find((e) => e.id === 'irrigation')!.owned).toBe(false)
  })

  it('purchaseEquipment throws when already owned or treasury insufficient or unknown', () => {
    const farm = createInitialFarm('Test Farm')
    const bought = purchaseEquipment(farm, 'irrigation')
    expect(() => purchaseEquipment(bought, 'irrigation')).toThrow('Equipment already owned: irrigation')

    const poorFarm = { ...farm, treasury: 499 }
    expect(() => purchaseEquipment(poorFarm, 'irrigation')).toThrow('Not enough treasury to buy irrigation (500€)')

    expect(() => purchaseEquipment(farm, 'tractor')).toThrow('Unknown equipment: tractor')
  })

  it('purchaseLivestock adds cattle and sheep to target paddock and deducts cost', () => {
    const farm = createInitialFarm('Test Farm')
    const withCattle = purchaseLivestock(farm, 'cattle', 2, 'field-1')
    const withSheep = purchaseLivestock(withCattle, 'sheep', 3, 'field-2')

    expect(withCattle.treasury).toBe(farm.treasury - 300)
    expect(withSheep.treasury).toBe(farm.treasury - 300 - 180)
    expect(withSheep.livestock).toHaveLength(2)
    expect(withSheep.livestock[0]).toMatchObject({
      id: 'animal-1',
      species: 'cattle',
      count: 2,
      health: 100,
      daysInPaddock: 0,
      currentPaddock: getField(withSheep, 'field-1'),
    })
    expect(withSheep.livestock[1]).toMatchObject({
      id: 'animal-2',
      species: 'sheep',
      count: 3,
      health: 100,
      daysInPaddock: 0,
      currentPaddock: getField(withSheep, 'field-2'),
    })
  })

  it('purchaseLivestock throws on insufficient treasury, invalid count, or missing field', () => {
    const farm = { ...createInitialFarm('Test Farm'), treasury: 100 }
    expect(() => purchaseLivestock(farm, 'cattle', 1, 'field-1')).toThrow('Not enough treasury to buy cattle (150€)')
    expect(() => purchaseLivestock(createInitialFarm('Test Farm'), 'sheep', 0, 'field-1')).toThrow(
      'Livestock count must be an integer >= 1'
    )
    expect(() => purchaseLivestock(createInitialFarm('Test Farm'), 'sheep', 1, 'missing-field')).toThrow(
      'Field not found: missing-field'
    )
  })
})

describe('M2 — Integrated score effects', () => {
  it('regenerative practices improve soil and carbon scores', () => {
    let farm = { ...createInitialFarm('Test Farm'), seedBank: ['wheat', 'legume'] }

    farm = plantCrop(farm, 'field-1', 'legume')
    farm = {
      ...farm,
      fields: farm.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, growthStage: 100 } } : fd
      ),
    }
    farm = harvestField(farm, 'field-1')
    farm = plantCoverCrop(farm, 'field-1')
    farm = addHedgerow(farm, 'field-1')

    const scoresBefore = calculateScores(farm)
    const advanced = advanceDays(farm, 15)
    const scoresAfter = calculateScores(advanced)

    expect(scoresAfter.carbon).toBeGreaterThanOrEqual(scoresBefore.carbon)
    expect(scoresAfter.soilHealth).toBeGreaterThanOrEqual(scoresBefore.soilHealth)
  })

  it('intensive monoculture degrades biodiversity score', () => {
    let farm = createInitialFarm('Test Farm')

    farm = plantCrop(farm, 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((fd) =>
        fd.id === 'field-1' ? { ...fd, crop: { ...fd.crop!, growthStage: 100 } } : fd
      ),
    }
    farm = harvestField(farm, 'field-1')
    farm = plantCrop(farm, 'field-1', 'wheat')

    const scoresBefore = calculateScores(farm)
    const advanced = advanceDays(farm, 15)
    const scoresAfter = calculateScores(advanced)

    expect(scoresAfter.biodiversity).toBeLessThanOrEqual(scoresBefore.biodiversity)
  })
})

describe('M5.1 — Gamification (missions, win/lose)', () => {
  it('first harvest completes mission and unlocks legume (idempotent)', () => {
    let farm = createInitialFarm('Test Farm')
    farm = plantCrop(farm, 'field-1', 'wheat')
    farm = {
      ...farm,
      fields: farm.fields.map((f) =>
        f.id === 'field-1' ? { ...f, crop: { ...f.crop!, growthStage: 100, health: 100 } } : f
      ),
    }

    const harvested = harvestField(farm, 'field-1')
    expect(harvested.harvestCount).toBe(1)
    expect(harvested.missionState.completed).toContain('first_harvest')
    expect(harvested.seedBank).toContain('legume')
    expect(harvested.status).toBe('playing')

    // idempotent: evaluating again does not duplicate unlock/mission
    const evaluated = evaluateMissionsAndStatus(harvested)
    expect(evaluated.missionState.completed.filter((m) => m === 'first_harvest')).toHaveLength(1)
    expect(evaluated.seedBank.filter((s) => s === 'legume')).toHaveLength(1)
  })

  it('soil health >= 70 completes soil_builder and unlocks maize', () => {
    const base = createInitialFarm('Test Farm')
    const farm: Farm = {
      ...base,
      fields: base.fields.map((f) => ({
        ...f,
        soil: { ...f.soil, nitrogen: 90, organicMatter: 90, pH: 6.5, compaction: 0, carbon: f.soil.carbon },
      })),
    }

    const evaluated = evaluateMissionsAndStatus(farm)
    expect(evaluated.missionState.completed).toContain('soil_builder')
    expect(evaluated.seedBank).toContain('maize')
  })

  it('biodiversity >= 70 completes mission and carbon >= 70 unlocks rapeseed', () => {
    const base = createInitialFarm('Test Farm')
    const farm: Farm = {
      ...base,
      fields: base.fields.map((f) => ({
        ...f,
        biodiversityIndex: 75,
        soil: { ...f.soil, carbon: 75 },
      })),
    }

    const evaluated = evaluateMissionsAndStatus(farm)
    expect(evaluated.missionState.completed).toContain('biodiversity_guardian')
    expect(evaluated.missionState.completed).toContain('carbon_farmer')
    expect(evaluated.seedBank).toContain('rapeseed')
  })

  it('loses when treasury is negative for 3 consecutive season rollovers', () => {
    let farm: Farm = { ...createInitialFarm('Test Farm'), treasury: -1, day: 29 }

    farm = advanceDay(farm) // rollover 1 -> seasonsElapsed 1
    expect(farm.seasonsElapsed).toBe(1)
    expect(farm.consecutiveNegativeTreasurySeasons).toBe(1)
    expect(farm.status).toBe('playing')

    farm = { ...farm, treasury: -1, day: 29 }
    farm = advanceDay(farm) // rollover 2
    expect(farm.consecutiveNegativeTreasurySeasons).toBe(2)
    expect(farm.status).toBe('playing')

    farm = { ...farm, treasury: -1, day: 29 }
    farm = advanceDay(farm) // rollover 3 => lose
    expect(farm.consecutiveNegativeTreasurySeasons).toBe(3)
    expect(farm.status).toBe('lost')

    // terminal: cannot advance after game over
    expect(() => advanceDay(farm)).toThrow('Game is over')
  })

  it('loses when average soil health is below 20 for 2 consecutive season rollovers', () => {
    const base = createInitialFarm('Test Farm')
    // Score ~17 (N=0,OM=0,compaction=100,pH 4.0 penalty) => clearly below LOSE threshold (20) at rollover
    const lowSoilFields = base.fields.map((f) => ({
      ...f,
      soil: { ...f.soil, nitrogen: 0, organicMatter: 0, pH: 4.0, compaction: 100, carbon: f.soil.carbon },
    }))
    let farm: Farm = { ...base, fields: lowSoilFields, day: 29 }

    farm = advanceDay(farm) // rollover 1
    expect(farm.consecutiveLowSoilSeasons).toBe(1)
    expect(farm.status).toBe('playing')

    farm = { ...farm, fields: farm.fields.map((f) => ({ ...f, soil: { ...f.soil, nitrogen: 0, organicMatter: 0, pH: 4.0, compaction: 100 } })), day: 29 }
    farm = advanceDay(farm) // rollover 2 => lose
    expect(farm.consecutiveLowSoilSeasons).toBe(2)
    expect(farm.status).toBe('lost')
  })

  it('loses immediately on evaluation when biodiversity collapses below 10', () => {
    const base = createInitialFarm('Test Farm')
    const collapsed: Farm = {
      ...base,
      fields: base.fields.map((f) => ({ ...f, biodiversityIndex: 5 })),
    }

    const evaluated = evaluateMissionsAndStatus(collapsed)
    expect(evaluated.status).toBe('lost')
  })

  it('wins when surviving 32 seasons with all scores > 60 and treasury positive', () => {
    const base = createInitialFarm('Test Farm')
    // Construct a stable, high-score farm. High OM/nitrogen keep soil/carbon strong.
    const rich: Farm = {
      ...base,
      treasury: 15000, // profit score 100
      seasonsElapsed: 31,
      day: 29,
      fields: base.fields.map((f) => ({
        ...f,
        biodiversityIndex: 80,
        soil: {
          ...f.soil,
          nitrogen: 80,
          organicMatter: 90,
          pH: 6.5,
          compaction: 10,
          moisture: 70,
          carbon: 80,
        },
      })),
    }

    // Rollover to season 32; counters update from rollover-moment scores, then daily update + evaluation runs.
    const next = advanceDay(rich)
    expect(next.seasonsElapsed).toBe(32)
    const scores = calculateScores(next)
    expect(scores.profit).toBeGreaterThan(60)
    expect(scores.soilHealth).toBeGreaterThan(60)
    expect(scores.biodiversity).toBeGreaterThan(60)
    expect(scores.carbon).toBeGreaterThan(60)
    expect(next.treasury).toBeGreaterThan(0)
    expect(next.status).toBe('won')
    expect(next.missionState.completed).toContain('regenerative_master')
  })
})
