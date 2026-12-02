import type { GameScores, Farm } from './simulation/types'

export function evaluateGameState(farm: Farm): {
  scores: GameScores
  gameOver: boolean
  win: boolean
  reason?: string
} {
  // Placeholder — real scoring calculated in engine.calculateScores
  // This file exists for future scoring logic expansion
  const scores = { profit: 0, soilHealth: 0, biodiversity: 0, carbon: 0 }

  let gameOver = false
  let win = false
  let reason: string | undefined

  if (farm.treasury < -5000) {
    gameOver = true
    reason = 'Treasury collapsed — farm bankrupt'
  }

  return { scores, gameOver, win, reason }
}
