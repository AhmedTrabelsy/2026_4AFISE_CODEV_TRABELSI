import type { Farm, GameScores, GameStatus, MissionId } from '@/lib/simulation/types'

export type { GameStatus }

export const SEASONS_PER_YEAR = 4
export const TARGET_SEASONS = 32
export const WIN_SCORE_THRESHOLD = 60
export const MISSION_SCORE_THRESHOLD = 70

export function allScoresAbove(scores: GameScores, threshold = WIN_SCORE_THRESHOLD): boolean {
  return (
    scores.profit > threshold &&
    scores.soilHealth > threshold &&
    scores.biodiversity > threshold &&
    scores.carbon > threshold
  )
}

/** Seasons survived, with a calendar fallback when the engine counter is missing. */
export function getSeasonsElapsed(farm: Farm): number {
  const stored = farm.seasonsElapsed
  if (typeof stored === 'number' && Number.isFinite(stored)) {
    return Math.max(0, Math.floor(stored))
  }
  const order: Farm['season'][] = ['spring', 'summer', 'autumn', 'winter']
  const seasonIndex = Math.max(0, order.indexOf(farm.season))
  const year = Math.max(1, farm.year)
  return (year - 1) * SEASONS_PER_YEAR + seasonIndex
}

/**
 * Authoritative status comes from the engine. The local derivation is only a
 * safety net for a partial/missing flag (e.g. hot reload during development).
 */
export function getGameStatus(farm: Farm, scores: GameScores): GameStatus {
  if (farm.status === 'playing' || farm.status === 'won' || farm.status === 'lost') {
    return farm.status
  }

  if (scores.biodiversity < 10) return 'lost'
  if ((farm.consecutiveNegativeTreasurySeasons ?? 0) >= 3) return 'lost'
  if ((farm.consecutiveLowSoilSeasons ?? 0) >= 2) return 'lost'
  if (
    getSeasonsElapsed(farm) >= TARGET_SEASONS &&
    allScoresAbove(scores) &&
    farm.treasury > 0
  ) {
    return 'won'
  }
  return 'playing'
}

/** Completed missions as tracked by the engine (defensive against partial state). */
export function getCompletedMissions(farm: Farm): MissionId[] {
  const completed = farm.missionState?.completed
  return Array.isArray(completed) ? completed : []
}

export function isMissionCompleted(farm: Farm, missionId: MissionId): boolean {
  return getCompletedMissions(farm).includes(missionId)
}

/** True once at least one crop has been harvested. */
export function hasHarvested(farm: Farm): boolean {
  if ((farm.harvestCount ?? 0) > 0) return true
  return farm.fields.some((field) => Boolean(field.lastCropVarietyId))
}
