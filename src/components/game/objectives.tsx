'use client'

import type { Farm, GameScores, MissionId } from '@/lib/simulation/types'
import { CROP_VARIETIES } from '@/lib/simulation/crop-varieties'
import {
  MISSION_SCORE_THRESHOLD,
  TARGET_SEASONS,
  WIN_SCORE_THRESHOLD,
  getSeasonsElapsed,
  hasHarvested,
  isMissionCompleted,
} from './gamification'

interface ObjectivesProps {
  farm: Farm
  scores: GameScores
}

interface MissionDef {
  key: MissionId
  icon: string
  title: string
  objective: string
  reward: string
  /** 0 → 1 completion ratio derived from the current scores. */
  progress: (farm: Farm, scores: GameScores) => number
  /** Optional numeric readout such as `45/70`. */
  readout?: (farm: Farm, scores: GameScores) => string
}

const ratio = (value: number, target: number) =>
  Math.max(0, Math.min(1, target > 0 ? value / target : 0))

const MISSIONS: MissionDef[] = [
  {
    key: 'first_harvest',
    icon: '🌾',
    title: 'Première récolte',
    objective: 'Récolter une culture',
    reward: 'Débloque la légumineuse',
    progress: (farm) => (hasHarvested(farm) ? 1 : 0),
  },
  {
    key: 'soil_builder',
    icon: '🪴',
    title: 'Bâtisseur de sol',
    objective: `Santé du sol ≥ ${MISSION_SCORE_THRESHOLD}`,
    reward: 'Débloque le maïs',
    progress: (_farm, scores) => ratio(scores.soilHealth, MISSION_SCORE_THRESHOLD),
    readout: (_farm, scores) => `${scores.soilHealth}/${MISSION_SCORE_THRESHOLD}`,
  },
  {
    key: 'biodiversity_guardian',
    icon: '🦋',
    title: 'Gardien de la biodiversité',
    objective: `Biodiversité ≥ ${MISSION_SCORE_THRESHOLD}`,
    reward: 'Bonus haies & pollinisateurs',
    progress: (_farm, scores) => ratio(scores.biodiversity, MISSION_SCORE_THRESHOLD),
    readout: (_farm, scores) => `${scores.biodiversity}/${MISSION_SCORE_THRESHOLD}`,
  },
  {
    key: 'carbon_farmer',
    icon: '🌍',
    title: 'Fermier du carbone',
    objective: `Carbone ≥ ${MISSION_SCORE_THRESHOLD}`,
    reward: 'Débloque le colza + prime carbone',
    progress: (_farm, scores) => ratio(scores.carbon, MISSION_SCORE_THRESHOLD),
    readout: (_farm, scores) => `${scores.carbon}/${MISSION_SCORE_THRESHOLD}`,
  },
  {
    key: 'regenerative_master',
    icon: '🏆',
    title: 'Maître régénératif',
    objective: `4 indicateurs > ${WIN_SCORE_THRESHOLD}`,
    reward: 'Victoire de la partie',
    progress: (_farm, scores) =>
      [scores.profit, scores.soilHealth, scores.biodiversity, scores.carbon].filter(
        (value) => value > WIN_SCORE_THRESHOLD
      ).length / 4,
    readout: (_farm, scores) =>
      `${[scores.profit, scores.soilHealth, scores.biodiversity, scores.carbon].filter(
        (value) => value > WIN_SCORE_THRESHOLD
      ).length}/4`,
  },
]

const VARIETY_EMOJI: Record<string, string> = {
  wheat: '🌾',
  maize: '🌽',
  legume: '🫘',
  rapeseed: '🌻',
}

const SHORT_NAMES: Record<string, string> = {
  wheat: 'Blé',
  maize: 'Maïs',
  legume: 'Légumineuse',
  rapeseed: 'Colza',
}

export default function Objectives({ farm, scores }: ObjectivesProps) {
  const seasonsElapsed = getSeasonsElapsed(farm)
  const seasonsPct = Math.min(100, (seasonsElapsed / TARGET_SEASONS) * 100)
  const varieties = Object.values(CROP_VARIETIES)

  const missions = MISSIONS.map((mission) => {
    const progress = Math.max(0, Math.min(1, mission.progress(farm, scores)))
    const completed = isMissionCompleted(farm, mission.key) || progress >= 1
    return { mission, progress, completed }
  })

  const completedCount = missions.filter((m) => m.completed).length

  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="section-label">Objectifs / Missions</div>
        <span className="chip py-0.5 text-[10px] text-leaf-300">
          {completedCount}/{missions.length}
        </span>
      </div>

      {/* Seasons survived */}
      <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Saisons survécues</span>
          <span className="font-semibold tabular-nums text-slate-200">
            {Math.min(seasonsElapsed, TARGET_SEASONS)} / {TARGET_SEASONS}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-leaf-500 to-sun transition-all duration-500"
            style={{ width: `${seasonsPct}%` }}
          />
        </div>
        <div className="mt-1 text-[10px] text-mist">
          Objectif : tenir la ferme 8 ans (32 saisons).
        </div>
      </div>

      {/* Missions */}
      <ul className="space-y-1.5">
        {missions.map(({ mission, progress, completed }) => (
          <li
            key={mission.key}
            className={`rounded-xl border px-2.5 py-2 transition ${
              completed
                ? 'border-leaf-400/30 bg-leaf-500/10'
                : 'border-white/10 bg-white/[0.02]'
            }`}
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 text-sm leading-none">{completed ? '✅' : mission.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-[11px] font-semibold ${
                      completed ? 'text-leaf-300' : 'text-slate-200'
                    }`}
                  >
                    {mission.title}
                  </span>
                  <span className="shrink-0 text-[10px] tabular-nums text-mist">
                    {mission.readout ? mission.readout(farm, scores) : completed ? 'fait' : '—'}
                  </span>
                </div>
                <div className="text-[10px] leading-tight text-mist">{mission.objective}</div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      completed ? 'bg-leaf-400' : 'bg-sun/70'
                    }`}
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] leading-tight text-leaf-300/80">
                  🎁 {mission.reward}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Seed bank */}
      <div className="mt-3 border-t border-white/10 pt-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="section-label">Semences</span>
          <span className="text-[10px] text-mist">
            {varieties.filter((v) => farm.seedBank.includes(v.id)).length}/{varieties.length} débloquées
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {varieties.map((variety) => {
            const unlocked = farm.seedBank.includes(variety.id)
            return (
              <span
                key={variety.id}
                title={unlocked ? variety.name : `${variety.name} — verrouillée`}
                className={`chip px-2 py-0.5 text-[10px] ${
                  unlocked
                    ? 'border-leaf-400/30 text-leaf-300'
                    : 'border-dashed border-white/10 text-slate-500'
                }`}
              >
                <span>{unlocked ? VARIETY_EMOJI[variety.id] ?? '🌱' : '🔒'}</span>
                <span>{SHORT_NAMES[variety.id] ?? variety.name}</span>
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
