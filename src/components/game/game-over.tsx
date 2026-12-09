'use client'

import type { Farm, GameScores } from '@/lib/simulation/types'
import {
  TARGET_SEASONS,
  WIN_SCORE_THRESHOLD,
  getGameStatus,
  getSeasonsElapsed,
} from './gamification'

interface GameOverProps {
  farm: Farm
  scores: GameScores
  onRestart: () => void
}

const SCORE_LABELS: { key: keyof GameScores; label: string; color: string }[] = [
  { key: 'profit', label: 'Profit', color: '#f4c95d' },
  { key: 'soilHealth', label: 'Santé du sol', color: '#c98457' },
  { key: 'biodiversity', label: 'Biodiversité', color: '#5bd68a' },
  { key: 'carbon', label: 'Carbone', color: '#9fb3a7' },
]

function formatMoney(value: number): string {
  return value.toLocaleString('fr-FR', { maximumFractionDigits: 0 })
}

function lossReasons(farm: Farm, scores: GameScores): string[] {
  const reasons: string[] = []

  if (scores.biodiversity < 10) {
    reasons.push(
      'Effondrement de la biodiversité (sous 10) : les pollinisateurs et auxiliaires ont disparu.'
    )
  }

  const lowSoilStreak = farm.consecutiveLowSoilSeasons ?? 0
  if (lowSoilStreak >= 2 || scores.soilHealth < 20) {
    reasons.push(
      lowSoilStreak >= 2
        ? `Les sols sont restés critiques pendant ${lowSoilStreak} saisons : la terre ne produit plus.`
        : 'La santé des sols est devenue trop faible pour maintenir les cultures.'
    )
  }

  const negativeTreasuryStreak = farm.consecutiveNegativeTreasurySeasons ?? 0
  if (negativeTreasuryStreak >= 3 || farm.treasury < 0) {
    reasons.push(
      negativeTreasuryStreak >= 3
        ? `La trésorerie est restée négative pendant ${negativeTreasuryStreak} saisons : l’exploitation est en faillite.`
        : 'La trésorerie négative ne permet plus de financer la saison suivante.'
    )
  }

  if (reasons.length === 0) {
    reasons.push('Les conditions de survie de l’exploitation ne sont plus réunies.')
  }

  return reasons
}

export default function GameOver({ farm, scores, onRestart }: GameOverProps) {
  const status = getGameStatus(farm, scores)
  if (status === 'playing') return null

  const won = status === 'won'
  const seasonsElapsed = getSeasonsElapsed(farm)
  const reasons = won ? [] : lossReasons(farm, scores)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-pasture-950/85 p-4 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-over-title"
        className={`panel w-full max-w-lg animate-pop-in overflow-hidden border ${
          won ? 'border-leaf-400/40' : 'border-red-400/30'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 pb-4 pt-6 text-center ${
            won
              ? 'bg-gradient-to-b from-leaf-500/20 via-leaf-500/5 to-transparent'
              : 'bg-gradient-to-b from-red-500/15 via-red-500/5 to-transparent'
          }`}
        >
          <div
            className={`mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl text-4xl ${
              won ? 'bg-leaf-500/20' : 'bg-red-500/15'
            }`}
          >
            {won ? '🏆' : '🥀'}
          </div>
          <h2
            id="game-over-title"
            className={`text-xl font-bold tracking-tight ${won ? 'text-leaf-300' : 'text-red-300'}`}
          >
            {won ? 'Ferme régénérée !' : 'La ferme s’éteint'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-300">
            {won ? (
              <>
                Vous avez tenu {seasonsElapsed} saisons et maintenu les quatre indicateurs
                au-dessus de {WIN_SCORE_THRESHOLD}. Une exploitation vivante, rentable et
                transmissible — bravo.
              </>
            ) : (
              <>Après {seasonsElapsed} saisons, l’exploitation n’a pas pu se maintenir.</>
            )}
          </p>
        </div>

        <div className="px-6 pb-6">
          {/* Final scores */}
          <div className="mb-3">
            <div className="section-label mb-2">Bilan final</div>
            <div className="grid grid-cols-2 gap-2">
              {SCORE_LABELS.map((score) => (
                <div
                  key={score.key}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <div className="text-[10px] uppercase tracking-wider text-mist">{score.label}</div>
                  <div className="flex items-baseline justify-between">
                    <span
                      className="text-xl font-bold tabular-nums"
                      style={{ color: score.color }}
                    >
                      {scores[score.key]}
                    </span>
                    <span className="text-[10px] text-mist">
                      {scores[score.key] > WIN_SCORE_THRESHOLD
                        ? 'objectif atteint'
                        : `cible > ${WIN_SCORE_THRESHOLD}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Loss reasons */}
          {!won && (
            <div className="mb-3 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2.5">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-red-300">
                Pourquoi la partie s’arrête
              </div>
              <ul className="space-y-1">
                {reasons.map((reason) => (
                  <li key={reason} className="flex gap-1.5 text-[11px] leading-snug text-red-100/90">
                    <span className="shrink-0">⚠️</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer stats */}
          <div className="mb-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px]">
            <span className="text-slate-400">
              Saisons <b className="tabular-nums text-slate-200">{seasonsElapsed}</b> / {TARGET_SEASONS}
            </span>
            <span className="text-slate-400">
              Trésorerie{' '}
              <b className={`tabular-nums ${farm.treasury < 0 ? 'text-red-400' : 'text-sun'}`}>
                {formatMoney(farm.treasury)} €
              </b>
            </span>
          </div>

          <button className="btn-primary w-full py-3 text-sm" onClick={onRestart}>
            <span>🔄</span> Recommencer
          </button>
          <p className="mt-2 text-center text-[10px] text-mist">
            Une nouvelle ferme repart de zéro, avec un stock de semences limité.
          </p>
        </div>
      </div>
    </div>
  )
}
