import type {
  Farm,
  Field,
  Season,
  WeatherEvent,
  CropVariety,
  GameScores,
  Animal,
  SoilState,
  MissionId,
  GameStatus,
} from './types'
import { CROP_VARIETIES, getVariety } from './crop-varieties'

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']
const DAYS_PER_SEASON = 30

// Economy
const SEED_COST = 100
const IRRIGATION_COST = 30
const EQUIPMENT_COSTS: Record<string, number> = {
  irrigation: 500,
}
const LIVESTOCK_COSTS: Record<'cattle' | 'sheep', number> = {
  cattle: 150,
  sheep: 60,
}

// Gamification / missions (see docs/scoring-system.md)
// Lose thresholds: negative treasury (< 0) for 3 consecutive season rollovers;
// average soil health < 20 for 2 consecutive season rollovers; biodiversity < 10 => immediate loss on evaluation.
// Win: survive >= 32 seasons (8 years) with all four scores > 60 and treasury > 0 at evaluation.
const LOSE_NEGATIVE_TREASURY_SEASONS = 3
const LOSE_LOW_SOIL_SEASONS = 2
const LOSE_SOIL_HEALTH_THRESHOLD = 20
const LOSE_BIODIVERSITY_THRESHOLD = 10
const WIN_SEASONS_REQUIRED = 32
const WIN_SCORE_THRESHOLD = 60
const WIN_TREASURY_MIN = 0

// Mission unlock mapping (deterministic, documented):
// - first_harvest unlocks 'legume' (basic nitrogen-fixing variety)
// - soil_builder unlocks 'maize' (higher-demand crop, unlocked once soil stewardship proven)
// - carbon_farmer unlocks 'rapeseed' (cash crop, reward path tied to carbon stewardship)
// - biodiversity_guardian / regenerative_master rewards are tracked as completed missions (no extra variety).
const MISSION_SEED_UNLOCKS: Partial<Record<MissionId, string>> = {
  first_harvest: 'legume',
  soil_builder: 'maize',
  carbon_farmer: 'rapeseed',
}

function assertPlaying(farm: Farm): void {
  if (farm.status !== 'playing') {
    throw new Error('Game is over')
  }
}

// ============================================================================
// Simulation constants
// ============================================================================

// Nitrogen cycle
const NITROGEN_MINERALIZATION_RATE = 0.05  // N released per OM point per day (kept below crop demand)
const NITROGEN_LEACHING_FRACTION = 0.25    // fraction of N lost during heavy rain
const HARVEST_NITROGEN_REMOVAL = 5         // N removed at harvest
const HARVEST_RESIDUE_OM = 5               // OM added from crop residues at harvest

// Organic matter dynamics
const OM_TILLAGE_LOSS = 4                  // OM lost per tillage operation
const OM_COVER_CROP_GAIN = 2               // OM gained per day with cover crop
const OM_COVER_CROP_CARBON = 2             // carbon gained per day with cover crop
const OM_OVERGRAZE_LOSS = 3                // OM lost per day when overgrazed
const OM_FALLOW_LOSS = 1                   // OM lost per day on bare fallow soil

// Water system
const MOISTURE_NATURAL_LOSS = 2            // base moisture lost per day
const MOISTURE_OM_RETENTION_BONUS = 0.02   // absolute moisture loss reduced per OM point
const MOISTURE_DROUGHT_EXTRA_LOSS = 15     // extra moisture lost during drought
const MOISTURE_HEAVY_RAIN_GAIN = 25        // moisture gained during heavy rain
const MOISTURE_IRRIGATION_GAIN = 20        // moisture gained per irrigation
const MOISTURE_HEATWAVE_EXTRA_LOSS = 10    // extra moisture lost during heatwave

// Rotational grazing
const OVERGRAZING_THRESHOLD_DAYS = 5       // max days in paddock before overgrazing
const MANURE_NITROGEN = 2                  // N added per grazing day per animal unit
const MANURE_OM = 1                        // OM added per grazing day per animal unit
const OVERGRAZE_NITROGEN_LOSS = 2          // N lost per day when overgrazed
const OVERGRAZE_COMPACTION_GAIN = 4        // compaction added when overgrazed
const OVERGRAZE_BIODIVERSITY_LOSS = 5      // biodiversity lost per day when overgrazed

// Biodynamics
const BIODIVERSITY_MONOCULTURE_PENALTY = 3
const BIODIVERSITY_ROTATION_BONUS = 2
const BIODIVERSITY_HEDGEROW_BONUS = 2
const BIODIVERSITY_COVER_CROP_BONUS = 1
const BIODIVERSITY_FERTILIZER_PENALTY = 4
const BIODIVERSITY_OVERGRAZE_PENALTY = 5
const BIODIVERSITY_NATURAL_DECAY = 0.5     // slow drift toward field baseline

// Carbon sequestration
const CARBON_COVER_CROP_GAIN = 2           // carbon gained per day with cover crop
const CARBON_OVERGRAZE_LOSS = 3            // carbon lost per day when overgrazed
const CARBON_FALLOW_LOSS = 1               // carbon lost per day on bare soil
const CARBON_TILLAGE_LOSS = 1              // carbon lost per tillage
const CARBON_OM_LINK = 0.3                 // carbon tracks OM buildup

// Weather severity thresholds for crop damage
const FROST_DAMAGE_BASE = 15
const HEATWAVE_HEALTH_LOSS = 8
const HEAVY_RAIN_COMPACTION_GAIN = 6

// ============================================================================
// Farm creation
// ============================================================================

export interface CreateFarmOptions {
  startingTreasury?: number
}

export function createInitialFarm(name: string, options: CreateFarmOptions = {}): Farm {
  const startingTreasury = options.startingTreasury ?? 5000
  return {
    id: 'farm-1',
    name,
    treasury: startingTreasury,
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
    // Seed bank progression: start with basic wheat only.
    // Unlocks: first_harvest -> legume, soil_builder -> maize, carbon_farmer -> rapeseed.
    seedBank: ['wheat'],
    weatherEvents: [],
    status: 'playing',
    missionState: { completed: [] },
    seasonsElapsed: 0,
    consecutiveNegativeTreasurySeasons: 0,
    consecutiveLowSoilSeasons: 0,
    harvestCount: 0,
  }
}

// ============================================================================
// Gamification / missions
// ============================================================================

function hasMission(farm: Farm, id: MissionId): boolean {
  return farm.missionState.completed.includes(id)
}

function completeMission(farm: Farm, id: MissionId): Farm {
  if (hasMission(farm, id)) return farm
  const nextCompleted = [...farm.missionState.completed, id]
  const unlock = MISSION_SEED_UNLOCKS[id]
  const seedBank =
    unlock && !farm.seedBank.includes(unlock) ? [...farm.seedBank, unlock] : farm.seedBank
  return {
    ...farm,
    seedBank,
    missionState: {
      ...farm.missionState,
      completed: nextCompleted,
    },
  }
}

function withMissionProgress(farm: Farm, scores: GameScores): Farm {
  let next = farm

  if (next.harvestCount > 0) {
    next = completeMission(next, 'first_harvest')
  }
  if (scores.soilHealth >= 70) {
    next = completeMission(next, 'soil_builder')
  }
  if (scores.biodiversity >= 70) {
    next = completeMission(next, 'biodiversity_guardian')
  }
  if (scores.carbon >= 70) {
    next = completeMission(next, 'carbon_farmer')
  }
  if (
    scores.profit > WIN_SCORE_THRESHOLD &&
    scores.soilHealth > WIN_SCORE_THRESHOLD &&
    scores.biodiversity > WIN_SCORE_THRESHOLD &&
    scores.carbon > WIN_SCORE_THRESHOLD
  ) {
    next = completeMission(next, 'regenerative_master')
  }

  return next
}

function deriveStatus(farm: Farm, scores: GameScores): GameStatus {
  if (farm.status !== 'playing') return farm.status

  // Lose conditions (evaluated on events/season rollovers/explicit evaluation).
  // Biodiversity collapse is immediate when evaluated.
  if (scores.biodiversity < LOSE_BIODIVERSITY_THRESHOLD) return 'lost'
  // Treasury below 0 for 3 consecutive season rollovers.
  if (farm.consecutiveNegativeTreasurySeasons >= LOSE_NEGATIVE_TREASURY_SEASONS) return 'lost'
  // Average soil health below 20 for 2 consecutive season rollovers.
  if (farm.consecutiveLowSoilSeasons >= LOSE_LOW_SOIL_SEASONS) return 'lost'

  // Win condition: survive 32 seasons (8 years) with all four scores above 60 and treasury positive.
  const allScoresAbove60 =
    scores.profit > WIN_SCORE_THRESHOLD &&
    scores.soilHealth > WIN_SCORE_THRESHOLD &&
    scores.biodiversity > WIN_SCORE_THRESHOLD &&
    scores.carbon > WIN_SCORE_THRESHOLD
  if (farm.seasonsElapsed >= WIN_SEASONS_REQUIRED && allScoresAbove60 && farm.treasury > WIN_TREASURY_MIN) {
    return 'won'
  }

  return 'playing'
}

/**
 * Evaluates mission completion and win/lose status from the current farm state.
 * Pure and idempotent: never un-completes missions and never flips a terminal status back.
 */
export function evaluateMissionsAndStatus(farm: Farm): Farm {
  if (farm.status !== 'playing') {
    return farm
  }

  const scores = calculateScores(farm)
  const withMissions = withMissionProgress(farm, scores)
  const status = deriveStatus(withMissions, scores)

  if (status === withMissions.status) {
    return withMissions
  }

  return {
    ...withMissions,
    status,
  }
}

// ============================================================================
// Time advancement
// ============================================================================

export function advanceDay(farm: Farm): Farm {
  assertPlaying(farm)

  const next = { ...farm }
  next.day += 1

  let rolledSeason = false
  if (next.day >= DAYS_PER_SEASON) {
    next.day = 0
    rolledSeason = true
    const seasonIndex = SEASONS.indexOf(next.season)
    next.season = SEASONS[(seasonIndex + 1) % SEASONS.length]
    if (next.season === 'spring') {
      next.year += 1
    }
  }

  // Season rollover: increment elapsed seasons and update consecutive lose-condition counters
  // based on current scores/treasury at the rollover moment (before daily field updates).
  if (rolledSeason) {
    next.seasonsElapsed = farm.seasonsElapsed + 1
    const rolloverScores = calculateScores(next)
    next.consecutiveNegativeTreasurySeasons =
      next.treasury < 0 ? farm.consecutiveNegativeTreasurySeasons + 1 : 0
    next.consecutiveLowSoilSeasons =
      rolloverScores.soilHealth < LOSE_SOIL_HEALTH_THRESHOLD
        ? farm.consecutiveLowSoilSeasons + 1
        : 0
  }

  // Activate/deactivate seasonal weather events
  next.weatherEvents = updateWeatherEvents(next)

  // Update each field: crops, soil, water, biodiversity, carbon
  next.fields = next.fields.map((field) => updateField(field, next))

  // Update livestock: grazing applies manure/overgrazing effects to the paddock field,
  // and updates the animal's daysInPaddock and health
  next.fields = next.livestock.reduce(
    (fields, animal) => applyGrazingToField({ ...next, fields }, animal),
    next.fields
  )
  next.livestock = next.livestock.map((animal) => updateAnimalState(animal, next))

  const evaluated = evaluateMissionsAndStatus(next)
  // Ensure rollover-triggered counters are preserved (evaluate is idempotent/pure on status/missions).
  return evaluated
}

function updateWeatherEvents(farm: Farm): WeatherEvent[] {
  const expected = getWeatherForSeason(farm.season)
  const active: WeatherEvent[] = []

  // Carry over already-active events that haven't expired
  for (const ev of farm.weatherEvents) {
    if (farm.day <= ev.startDay + ev.durationDays) {
      active.push({ ...ev })
    }
  }

  // Activate new event if its start day is today and not already active
  if (expected) {
    const alreadyActive = active.some((a) => a.type === expected.type)
    if (!alreadyActive && farm.day === expected.startDay) {
      active.push({ ...expected })
    }
  }

  return active
}

// ============================================================================
// Field update (per field, per day)
// ============================================================================

function updateField(field: Field, farm: Farm): Field {
  let next = { ...field }

  // 1. Update crop growth (if crop present)
  if (next.crop) {
    next = updateCrop(next, farm)
  }

  // 2. Water / moisture dynamics (natural loss before weather adds rain)
  next = updateWater(next, farm)

  // 3. Apply weather event effects
  next = applyWeatherToField(next, farm)

  // 4. Soil nitrogen cycle (mineralization, leaching, fixation)
  next = updateNitrogenCycle(next, farm)

  // 5. Organic matter dynamics
  next = updateOrganicMatter(next, farm)

  // 6. Biodiversity dynamics
  next = updateBiodiversity(next, farm)

  // 7. Carbon sequestration
  next = updateCarbon(next, farm)

  // Clamp all soil values
  next.soil = clampSoil(next.soil)
  next.biodiversityIndex = clamp0100(next.biodiversityIndex)
  next.waterRetention = clamp0100(next.waterRetention)

  return next
}

// Clamp helpers
function clamp0100(v: number): number {
  return Math.max(0, Math.min(100, v))
}
function clampSoil(s: SoilState): SoilState {
  return {
    nitrogen: clamp0100(s.nitrogen),
    organicMatter: clamp0100(s.organicMatter),
    pH: Math.max(3, Math.min(10, s.pH)),
    compaction: clamp0100(s.compaction),
    moisture: clamp0100(s.moisture),
    carbon: clamp0100(s.carbon),
  }
}

// ============================================================================
// Crop growth
// ============================================================================

function updateCrop(field: Field, farm: Farm): Field {
  if (!field.crop) return field

  const variety = getVariety(field.crop.variety.id)
  if (!variety) return field

  const daysGrown = farm.day - field.crop.plantingDay
  const growthProgress = Math.min(100, (daysGrown / variety.growthDays) * 100)

  // Nitrogen consumption by crop
  const nitrogenLoss = Math.min(field.soil.nitrogen, variety.nitrogenDemand)

  // Water stress
  const waterAvailable = field.soil.moisture * field.waterRetention / 100
  const waterStress = Math.min(
    100,
    field.crop.waterStress + Math.max(0, variety.waterDemand - waterAvailable)
  )

  // Health: reduced by water stress and weather
  let health = Math.max(0, Math.min(100, 100 - waterStress))

  const next = { ...field }
  next.crop = {
    ...field.crop,
    growthStage: growthProgress,
    health,
    waterStress,
  }
  next.soil = {
    ...field.soil,
    nitrogen: Math.max(0, field.soil.nitrogen - nitrogenLoss),
  }

  return next
}

// ============================================================================
// Weather effects on fields
// ============================================================================

function applyWeatherToField(field: Field, farm: Farm): Field {
  let next = { ...field }

  for (const ev of farm.weatherEvents) {
    next = applySingleWeather(next, ev, farm)
  }

  return next
}

function applySingleWeather(field: Field, ev: WeatherEvent, farm: Farm): Field {
  const { type, severity } = ev
  const variety = field.crop ? getVariety(field.crop.variety.id) : undefined
  const next = { ...field }

  switch (type) {
    case 'frost': {
      // Frost damages sensitive crops; minimal soil effect
      if (next.crop && variety) {
        const tolerance = variety.frostTolerance
        const damage = Math.max(0, (severity - tolerance) / 100) * FROST_DAMAGE_BASE
        next.crop = {
          ...next.crop,
          health: Math.max(0, next.crop.health - damage),
        }
      }
      break
    }

    case 'heatwave': {
      // Heatwave: water stress, moisture loss, health loss
      next.soil = {
        ...next.soil,
        moisture: Math.max(0, next.soil.moisture - MOISTURE_HEATWAVE_EXTRA_LOSS),
      }
      if (next.crop && variety) {
        const tolerance = variety.heatTolerance
        const damage = Math.max(0, (severity - tolerance) / 100) * HEATWAVE_HEALTH_LOSS
        next.crop = {
          ...next.crop,
          health: Math.max(0, next.crop.health - damage),
          waterStress: Math.min(100, next.crop.waterStress + severity / 5),
        }
      }
      break
    }

    case 'heavyRain': {
      // Heavy rain: moisture gain, nitrogen leaching, compaction increase
      next.soil = {
        ...next.soil,
        moisture: Math.min(100, next.soil.moisture + MOISTURE_HEAVY_RAIN_GAIN),
        compaction: Math.min(100, next.soil.compaction + HEAVY_RAIN_COMPACTION_GAIN),
      }
      // Nitrogen leaching handled in updateNitrogenCycle
      if (next.crop) {
        // Heavy rain can damage mature crops slightly
        next.crop = {
          ...next.crop,
          health: Math.max(0, next.crop.health - severity / 20),
        }
      }
      break
    }

    case 'drought': {
      // Drought: severe moisture loss, crop water stress
      next.soil = {
        ...next.soil,
        moisture: Math.max(0, next.soil.moisture - MOISTURE_DROUGHT_EXTRA_LOSS),
      }
      if (next.crop) {
        next.crop = {
          ...next.crop,
          waterStress: Math.min(100, next.crop.waterStress + severity / 3),
          health: Math.max(0, next.crop.health - severity / 20),
        }
      }
      break
    }

    case 'normal':
      break
  }

  return next
}

// ============================================================================
// Nitrogen cycle
// ============================================================================

function updateNitrogenCycle(field: Field, farm: Farm): Field {
  const next = { ...field }
  let nitrogen = next.soil.nitrogen

  // 1. Organic matter mineralization: OM slowly releases nitrogen
  const mineralization = next.soil.organicMatter * NITROGEN_MINERALIZATION_RATE
  nitrogen += mineralization

  // 2. Legume nitrogen fixation (if a legume crop is growing)
  if (next.crop && next.crop.variety.nitrogenFixation > 0) {
    nitrogen += next.crop.variety.nitrogenFixation
  }

  // 3. Heavy rain leaching: lose a fraction of available nitrogen
  const heavyRain = farm.weatherEvents.find((e) => e.type === 'heavyRain')
  if (heavyRain) {
    const leaching = nitrogen * (NITROGEN_LEACHING_FRACTION * heavyRain.severity / 100)
    nitrogen -= leaching
  }

  next.soil.nitrogen = Math.max(0, nitrogen)
  return next
}

// ============================================================================
// Organic matter dynamics
// ============================================================================

function updateOrganicMatter(field: Field, farm: Farm): Field {
  const next = { ...field }
  let om = next.soil.organicMatter

  // Cover crops add OM
  if (next.coverCrop) {
    om += OM_COVER_CROP_GAIN
  }

  // Bare fallow loses OM slowly
  if (!next.crop && !next.coverCrop) {
    om -= OM_FALLOW_LOSS
  }

  next.soil.organicMatter = Math.max(0, om)
  return next
}

// ============================================================================
// Water / moisture dynamics
// ============================================================================

function updateWater(field: Field, farm: Farm): Field {
  const next = { ...field }
  let moisture = next.soil.moisture

  // Natural moisture loss, reduced by organic matter (water retention)
  const omRetention = next.soil.organicMatter * MOISTURE_OM_RETENTION_BONUS
  const netLoss = Math.max(0, MOISTURE_NATURAL_LOSS - omRetention)
  moisture -= netLoss

  // Drought extra loss
  const drought = farm.weatherEvents.find((e) => e.type === 'drought')
  if (drought) {
    moisture -= MOISTURE_DROUGHT_EXTRA_LOSS * (drought.severity / 100)
  }

  // Heatwave already applied extra loss in weather step

  next.soil.moisture = Math.max(0, moisture)
  return next
}

// ============================================================================
// Biodiversity dynamics
// ============================================================================

function updateBiodiversity(field: Field, farm: Farm): Field {
  const next = { ...field }
  let bio = next.biodiversityIndex

  // Monoculture penalty: same crop as last time
  if (next.crop && next.lastCropVarietyId && next.crop.variety.id === next.lastCropVarietyId) {
    bio -= BIODIVERSITY_MONOCULTURE_PENALTY
  }

  // Cover crop bonus
  if (next.coverCrop) {
    bio += BIODIVERSITY_COVER_CROP_BONUS
  }

  // Hedgerow bonus
  if (next.hedgerow) {
    bio += BIODIVERSITY_HEDGEROW_BONUS
  }

  // Slow natural drift
  bio -= BIODIVERSITY_NATURAL_DECAY

  next.biodiversityIndex = Math.max(0, Math.min(100, bio))
  return next
}

// ============================================================================
// Carbon sequestration
// ============================================================================

function updateCarbon(field: Field, farm: Farm): Field {
  const next = { ...field }
  let carbon = next.soil.carbon

  // Cover crops sequester carbon
  if (next.coverCrop) {
    carbon += CARBON_COVER_CROP_GAIN
  }

  // Bare soil loses carbon
  if (!next.crop && !next.coverCrop) {
    carbon -= CARBON_FALLOW_LOSS
  }

  // Carbon linked to organic matter buildup
  const omGain = Math.max(0, next.soil.organicMatter - 40) / 100
  carbon += omGain

  next.soil.carbon = Math.max(0, carbon)
  return next
}

// ============================================================================
// Livestock / rotational grazing
// ============================================================================

/** Apply grazing effects (manure + overgrazing) to the paddock field. Returns updated fields. */
function applyGrazingToField(farm: Farm, animal: Animal): Field[] {
  if (!animal.currentPaddock) return farm.fields

  const fieldIndex = farm.fields.findIndex((f) => f.id === animal.currentPaddock!.id)
  if (fieldIndex === -1) return farm.fields

  const field = farm.fields[fieldIndex]
  const daysInPaddock = animal.daysInPaddock + 1

  const nextFields = [...farm.fields]
  const nextField = { ...field }

  // Manure adds nitrogen and organic matter
  const manureN = MANURE_NITROGEN * animal.count
  const manureOM = MANURE_OM * animal.count
  nextField.soil = {
    ...nextField.soil,
    nitrogen: Math.min(100, nextField.soil.nitrogen + manureN),
    organicMatter: Math.min(100, nextField.soil.organicMatter + manureOM),
  }

  // Overgrazing check
  const overgrazing = daysInPaddock > OVERGRAZING_THRESHOLD_DAYS
  if (overgrazing) {
    nextField.soil = {
      ...nextField.soil,
      nitrogen: Math.max(0, nextField.soil.nitrogen - OVERGRAZE_NITROGEN_LOSS * animal.count),
      organicMatter: Math.max(0, nextField.soil.organicMatter - OM_OVERGRAZE_LOSS * animal.count),
      compaction: Math.min(100, nextField.soil.compaction + OVERGRAZE_COMPACTION_GAIN * animal.count),
    }
    nextField.biodiversityIndex = Math.max(
      0,
      nextField.biodiversityIndex - OVERGRAZE_BIODIVERSITY_LOSS * animal.count
    )
  }

  nextFields[fieldIndex] = nextField
  return nextFields
}

/** Update an animal's state (daysInPaddock, health) for the day. */
function updateAnimalState(animal: Animal, farm: Farm): Animal {
  const next = { ...animal }

  if (next.currentPaddock) {
    next.daysInPaddock += 1
  }

  // Animal health affected by drought/heatwave
  const drought = farm.weatherEvents.find((e) => e.type === 'drought')
  const heatwave = farm.weatherEvents.find((e) => e.type === 'heatwave')
  let health = next.health
  if (drought) health -= drought.severity / 10
  if (heatwave) health -= heatwave.severity / 15
  next.health = Math.max(0, Math.min(100, health))

  return next
}

// ============================================================================
// Player actions
// ============================================================================

export function plantCrop(farm: Farm, fieldId: string, varietyId: string): Farm {
  assertPlaying(farm)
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
  if (farm.treasury < SEED_COST) {
    throw new Error(`Not enough treasury to plant (${SEED_COST}€)`)
  }

  const field = farm.fields[fieldIndex]

  // Record last crop for rotation tracking before replacing
  const lastCropId = field.crop?.variety.id ?? field.lastCropVarietyId

  // Tillage effect on planting: compaction + OM oxidation
  const tilledSoil = {
    ...field.soil,
    compaction: Math.min(100, field.soil.compaction + 3),
    organicMatter: Math.max(0, field.soil.organicMatter - OM_TILLAGE_LOSS / 2),
  }

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...field,
    soil: tilledSoil,
    crop: {
      variety,
      plantingDay: farm.day,
      growthStage: 0,
      health: 100,
      waterStress: 0,
    },
    lastCropVarietyId: lastCropId,
    coverCrop: false,
    tillageCount: (field.tillageCount || 0) + 1,
  }
  next.treasury -= SEED_COST // seed cost

  return next
}

export function harvestField(farm: Farm, fieldId: string): Farm {
  assertPlaying(farm)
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
    lastCropVarietyId: variety.id,
    coverCrop: false,
    soil: {
      ...field.soil,
      nitrogen: Math.max(0, field.soil.nitrogen - HARVEST_NITROGEN_REMOVAL),
      organicMatter: Math.min(100, field.soil.organicMatter + HARVEST_RESIDUE_OM),
    },
  }
  next.treasury += revenue
  next.harvestCount = farm.harvestCount + 1

  return evaluateMissionsAndStatus(next)
}

export function graze(farm: Farm, animalId: string, fieldId: string): Farm {
  const animalIndex = farm.livestock.findIndex((a) => a.id === animalId)
  if (animalIndex === -1) throw new Error(`Animal not found: ${animalId}`)

  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const animal = farm.livestock[animalIndex]

  const next = { ...farm }
  next.livestock = [...farm.livestock]
  next.livestock[animalIndex] = {
    ...animal,
    currentPaddock: farm.fields[fieldIndex],
    daysInPaddock: 0, // reset on move/graze
  }

  return next
}

export function movePaddock(farm: Farm, animalId: string, fieldId: string): Farm {
  return graze(farm, animalId, fieldId)
}

export function fertilize(farm: Farm, fieldId: string, type: 'synthetic' | 'organic'): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const field = farm.fields[fieldIndex]
  const hasTractor = farm.equipment.some((e) => e.id === 'tractor' && e.owned)
  if (!hasTractor) throw new Error('Tractor required for fertilization')

  const next = { ...farm }
  next.fields = [...farm.fields]

  let nitrogenGain = 0
  let omChange = 0
  let bioChange = 0
  let cost = 0

  if (type === 'synthetic') {
    nitrogenGain = 15
    omChange = -2
    bioChange = -BIODIVERSITY_FERTILIZER_PENALTY
    cost = 80
  } else {
    nitrogenGain = 8
    omChange = 3
    bioChange = -1
    cost = 120
  }

  if (next.treasury < cost) throw new Error('Insufficient treasury')

  next.fields[fieldIndex] = {
    ...field,
    soil: {
      ...field.soil,
      nitrogen: Math.min(100, field.soil.nitrogen + nitrogenGain),
      organicMatter: Math.max(0, Math.min(100, field.soil.organicMatter + omChange)),
    },
    biodiversityIndex: Math.max(0, Math.min(100, field.biodiversityIndex + bioChange)),
  }
  next.treasury -= cost

  return next
}

export function irrigate(farm: Farm, fieldId: string): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const hasIrrigation = farm.equipment.some((e) => e.id === 'irrigation' && e.owned)
  if (!hasIrrigation) throw new Error('Irrigation equipment not owned')
  if (farm.treasury < IRRIGATION_COST) {
    throw new Error(`Not enough treasury to irrigate (${IRRIGATION_COST}€)`)
  }

  const field = farm.fields[fieldIndex]
  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...field,
    soil: {
      ...field.soil,
      moisture: Math.min(100, field.soil.moisture + MOISTURE_IRRIGATION_GAIN),
    },
  }
  next.treasury -= IRRIGATION_COST // irrigation cost

  return next
}

export function plantCoverCrop(farm: Farm, fieldId: string): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const field = farm.fields[fieldIndex]
  if (field.crop) throw new Error(`Cannot plant cover crop: field has a cash crop`)

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...field,
    coverCrop: true,
  }

  return next
}

export function removeCoverCrop(farm: Farm, fieldId: string): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...farm.fields[fieldIndex],
    coverCrop: false,
  }

  return next
}

export function addHedgerow(farm: Farm, fieldId: string): Farm {
  const fieldIndex = farm.fields.findIndex((f) => f.id === fieldId)
  if (fieldIndex === -1) throw new Error(`Field not found: ${fieldId}`)

  const next = { ...farm }
  next.fields = [...farm.fields]
  next.fields[fieldIndex] = {
    ...farm.fields[fieldIndex],
    hedgerow: true,
  }

  return next
}

export function purchaseEquipment(farm: Farm, equipmentId: string): Farm {
  const cost = EQUIPMENT_COSTS[equipmentId]
  if (cost === undefined) {
    throw new Error(`Unknown equipment: ${equipmentId}`)
  }

  const equipmentIndex = farm.equipment.findIndex((e) => e.id === equipmentId)
  if (equipmentIndex === -1) {
    throw new Error(`Equipment not found: ${equipmentId}`)
  }

  const equipment = farm.equipment[equipmentIndex]
  if (equipment.owned) {
    throw new Error(`Equipment already owned: ${equipmentId}`)
  }
  if (farm.treasury < cost) {
    throw new Error(`Not enough treasury to buy ${equipmentId} (${cost}€)`)
  }

  const next = { ...farm }
  next.equipment = [...farm.equipment]
  next.equipment[equipmentIndex] = {
    ...equipment,
    owned: true,
  }
  next.treasury -= cost

  return next
}

export function purchaseLivestock(
  farm: Farm,
  species: 'cattle' | 'sheep',
  count: number,
  fieldId: string
): Farm {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Livestock count must be an integer >= 1')
  }

  const costPerHead = LIVESTOCK_COSTS[species]
  if (costPerHead === undefined) {
    throw new Error(`Unsupported livestock species: ${species}`)
  }

  const field = farm.fields.find((f) => f.id === fieldId)
  if (!field) {
    throw new Error(`Field not found: ${fieldId}`)
  }

  const totalCost = costPerHead * count
  if (farm.treasury < totalCost) {
    throw new Error(`Not enough treasury to buy ${species} (${totalCost}€)`)
  }

  const newAnimal: Animal = {
    id: `animal-${farm.livestock.length + 1}`,
    species,
    count,
    health: 100,
    currentPaddock: field,
    daysInPaddock: 0,
  }

  return {
    ...farm,
    treasury: farm.treasury - totalCost,
    livestock: [...farm.livestock, newAnimal],
  }
}

// ============================================================================
// Scores
// ============================================================================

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

// ============================================================================
// Weather
// ============================================================================

export function getWeatherForSeason(season: Season): WeatherEvent | null {
  const weatherMap: Record<Season, WeatherEvent | null> = {
    spring: null,
    summer: { type: 'heatwave', severity: 30, durationDays: 3, startDay: 15 },
    autumn: { type: 'heavyRain', severity: 40, durationDays: 2, startDay: 20 },
    winter: { type: 'frost', severity: 50, durationDays: 5, startDay: 5 },
  }
  return weatherMap[season]
}
