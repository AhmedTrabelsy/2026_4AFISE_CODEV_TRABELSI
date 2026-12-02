import type {
  Farm,
  Field,
  Season,
  WeatherEvent,
  CropVariety,
  GameScores,
} from './types'
import { CROP_VARIETIES, getVariety } from './crop-varieties'

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']
const DAYS_PER_SEASON = 30

export function createInitialFarm(name: string): Farm {
  return {
    id: 'farm-1',
    name,
    treasury: 5000,
    season: 'spring',
    day: 0,
    year: 1,
    fields: [
      {
        id: 'field-1',
        size: 5,
        soil: {
          nitrogen: 50,
          organicMatter: 40,
          pH: 6.5,
          compaction: 20,
          moisture: 60,
          carbon: 30,
        },
        crop: null,
        biodiversityIndex: 60,
        waterRetention: 50,
        x: 100,
        y: 100,
      },
      {
        id: 'field-2',
        size: 5,
        soil: {
          nitrogen: 40,
          organicMatter: 35,
          pH: 6.2,
          compaction: 30,
          moisture: 55,
          carbon: 25,
        },
        crop: null,
        biodiversityIndex: 55,
        waterRetention: 45,
        x: 300,
        y: 100,
      },
      {
        id: 'field-3',
        size: 5,
        soil: {
          nitrogen: 55,
          organicMatter: 45,
          pH: 6.8,
          compaction: 15,
          moisture: 65,
          carbon: 35,
        },
        crop: null,
        biodiversityIndex: 65,
        waterRetention: 55,
        x: 200,
        y: 300,
      },
    ],
    livestock: [],
    equipment: [
      { id: 'tractor', name: 'Tracteur', owned: true, fuelConsumption: 5, compactionImpact: 10, maintenanceCost: 200 },
      { id: 'seeder', name: 'Semeuse', owned: true, fuelConsumption: 2, compactionImpact: 5, maintenanceCost: 100 },
      { id: 'irrigation', name: 'Irrigation', owned: false, fuelConsumption: 3, compactionImpact: 2, maintenanceCost: 150 },
    ],
    seedBank: ['wheat', 'maize', 'legume', 'rapeseed'],
  }
}

export function advanceDay(farm: Farm): Farm {
  const next = { ...farm }
  next.day += 1

  if (next.day >= DAYS_PER_SEASON) {
    next.day = 0
    const seasonIndex = SEASONS.indexOf(next.season)
    next.season = SEASONS[(seasonIndex + 1) % SEASONS.length]
    if (next.season === 'spring') {
      next.year += 1
    }
  }

  // Update crops
  next.fields = next.fields.map((field) => updateCrop(field, next))

  return next
}

function updateCrop(field: Field, farm: Farm): Field {
  if (!field.crop) return field

  const variety = getVariety(field.crop.variety.id)
  if (!variety) return field

  const daysGrown = farm.day - field.crop.plantingDay
  const growthProgress = Math.min(100, (daysGrown / variety.growthDays) * 100)

  // Nitrogen consumption
  const nitrogenLoss = Math.min(field.soil.nitrogen, variety.nitrogenDemand)

  // Water stress
  const waterAvailable = field.soil.moisture * field.waterRetention / 100
  const waterStress = Math.min(100, field.crop.waterStress + Math.max(0, variety.waterDemand - waterAvailable))

  const next = { ...field }
  next.crop = {
    ...field.crop,
    growthStage: growthProgress,
    health: Math.max(0, Math.min(100, 100 - waterStress)),
    waterStress,
  }
  next.soil = {
    ...field.soil,
    nitrogen: Math.max(0, field.soil.nitrogen - nitrogenLoss),
  }

  return next
}

export function plantCrop(farm: Farm, fieldId: string, varietyId: string): Farm {
  const variety = getVariety(varietyId)
  if (!variety) throw new Error(`Unknown variety: ${varietyId}`)
  if (!variety.seasonCompatibility.includes(farm.season)) {
    throw new Error(`${variety.name} cannot be planted in ${farm.season}`)
  }
  if (!farm.seedBank.includes(varietyId)) {
    throw new Error(`Variety ${varietyId} not unlocked in seed bank`)
  }

  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)
  if (farm.fields[fieldIndex].crop) {
    throw new Error(`Field already has a crop`)
  }

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...farm.fields[fieldIndex],
    crop: {
      variety,
      plantingDay: farm.day,
      growthStage: 0,
      health: 100,
      waterStress: 0,
    },
  }
  next.treasury -= 100 // seed cost

  return next
}

export function harvestField(farm: Farm, fieldId: string): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const field = farm.fields[fieldIndex]
  if (!field.crop) throw new Error(`No crop to harvest`)
  if (field.crop.growthStage < 100) throw new Error(`Crop not mature`)

  const variety = field.crop.variety
  const revenue = field.size * variety.yieldPerHa * variety.marketPrice * (field.crop.health / 100)

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...field,
    crop: null,
    soil: {
      ...field.soil,
      nitrogen: Math.max(0, field.soil.nitrogen - 5), // harvest removes nitrogen
      organicMatter: Math.min(100, field.soil.organicMatter + 5), // residues add OM
    },
  }
  next.treasury += revenue

  return next
}

export function calculateScores(farm: Farm): GameScores {
  // Profit score
  const profitScore = Math.min(100, Math.max(0, (farm.treasury - 5000) / 10000 * 100))

  // Soil health score
  const soilScores = farm.fields.map((f) => {
    const phPenalty = Math.abs(f.soil.pH - 6.5) / 3.5 * 20
    return (
      f.soil.nitrogen * 0.3 +
      f.soil.organicMatter * 0.3 +
      (100 - f.soil.compaction) * 0.2 +
      Math.max(0, 100 - phPenalty) * 0.2
    )
  })
  const soilHealthScore = soilScores.reduce((a, b) => a + b, 0) / soilScores.length

  // Biodiversity score
  const bioScore = farm.fields.reduce((a, b) => a + b.biodiversityIndex, 0) / farm.fields.length

  // Carbon score
  const carbonScore = farm.fields.reduce((a, b) => a + b.soil.carbon, 0) / farm.fields.length

  return {
    profit: Math.round(profitScore),
    soilHealth: Math.round(soilHealthScore),
    biodiversity: Math.round(bioScore),
    carbon: Math.round(carbonScore),
  }
}

export function getWeatherForSeason(season: Season): WeatherEvent | null {
  // Simple deterministic weather based on season
  const weatherMap: Record<Season, WeatherEvent | null> = {
    spring: null,
    summer: { type: 'heatwave', severity: 30, durationDays: 3, startDay: 15 },
    autumn: { type: 'heavyRain', severity: 40, durationDays: 2, startDay: 20 },
    winter: { type: 'frost', severity: 50, durationDays: 5, startDay: 5 },
  }
  return weatherMap[season]
}
