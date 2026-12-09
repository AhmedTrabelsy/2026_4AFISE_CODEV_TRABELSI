export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

export type WeatherType = 'normal' | 'frost' | 'heatwave' | 'heavyRain' | 'drought'

export type GameStatus = 'playing' | 'won' | 'lost'

export type MissionId =
  | 'first_harvest'
  | 'soil_builder'
  | 'biodiversity_guardian'
  | 'carbon_farmer'
  | 'regenerative_master'

export interface MissionState {
  completed: MissionId[]
}

export interface SoilState {
  nitrogen: number        // 0-100
  organicMatter: number   // 0-100
  pH: number              // 3.0-10.0
  compaction: number      // 0-100 (0 = loose)
  moisture: number        // 0-100
  carbon: number          // 0-100
}

export interface CropVariety {
  id: string
  name: string
  growthDays: number
  nitrogenDemand: number
  nitrogenFixation: number
  waterDemand: number
  frostTolerance: number  // 0-100
  heatTolerance: number   // 0-100
  yieldPerHa: number
  marketPrice: number     // EUR per ton
  seasonCompatibility: Season[]
  rootDepth: number
}

export interface CropInstance {
  variety: CropVariety
  plantingDay: number
  growthStage: number     // 0-100
  health: number          // 0-100
  waterStress: number     // 0-100
}

export interface Field {
  id: string
  size: number            // hectares
  soil: SoilState
  crop: CropInstance | null
  biodiversityIndex: number // 0-100
  waterRetention: number  // 0-100
  x: number               // canvas coordinate
  y: number               // canvas coordinate
  lastCropVarietyId?: string   // variety last grown (rotation tracking)
  coverCrop?: boolean          // cover crop currently active on this field
  hedgerow?: boolean           // hedgerows/field margins present
  tillageCount?: number        // consecutive tillage operations
}

export interface Animal {
  id: string
  species: string
  count: number
  health: number          // 0-100
  currentPaddock: Field | null
  daysInPaddock: number
}

export interface WeatherEvent {
  type: WeatherType
  severity: number        // 0-100
  durationDays: number
  startDay: number
}

export interface Equipment {
  id: string
  name: string
  owned: boolean
  fuelConsumption: number
  compactionImpact: number
  maintenanceCost: number // per season
}

export interface Farm {
  id: string
  name: string
  treasury: number        // EUR
  season: Season
  day: number             // day within season (0-29)
  year: number
  fields: Field[]
  livestock: Animal[]
  equipment: Equipment[]
  seedBank: string[]      // unlocked variety IDs
  weatherEvents: WeatherEvent[]  // currently active weather events
  status: GameStatus
  missionState: MissionState
  seasonsElapsed: number
  consecutiveNegativeTreasurySeasons: number
  consecutiveLowSoilSeasons: number
  harvestCount: number
}

export interface GameScores {
  profit: number      // 0-100
  soilHealth: number  // 0-100
  biodiversity: number // 0-100
  carbon: number      // 0-100
}
