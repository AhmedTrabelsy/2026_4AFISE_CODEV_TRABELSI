'use client'

import type { GameScores } from '@/lib/simulation/types'

interface HudProps {
  scores: GameScores
  treasury: number
  season: string
  day: number
  year: number
}

export default function Hud({ scores, treasury, season, day, year }: HudProps) {
  return (
    <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur p-4 rounded-lg border border-white/20">
      <div className="text-xs text-gray-300 mb-2 uppercase tracking-wider">
        Terre & Troupeau — Année {year}, {season}, Jour {day}
      </div>
      <div className="flex gap-4">
        <ScoreCard label="Profit" value={scores.profit} color="#feca57" />
        <ScoreCard label="Sol" value={scores.soilHealth} color="#2d6a4f" />
        <ScoreCard label="Biodiversité" value={scores.biodiversity} color="#48bb78" />
        <ScoreCard label="Carbone" value={scores.carbon} color="#718096" />
      </div>
      <div className="mt-4 text-sm text-gray-200">
        Trésorerie: {treasury.toFixed(0)} €
      </div>
    </div>
  )
}

function ScoreCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-lg font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  )
}
