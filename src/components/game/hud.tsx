'use client'

import type { Farm, GameScores, WeatherEvent } from '@/lib/simulation/types'
import { getWeatherForSeason } from '@/lib/simulation'

interface HudProps {
  farm: Farm
  scores: GameScores
}

const WEATHER_LABELS: Record<string, string> = {
  normal: 'Beau temps',
  frost: 'Gel',
  heatwave: 'Vague de chaleur',
  heavyRain: 'Pluie forte',
  drought: 'Sécheresse',
}

function getCurrentWeather(farm: Farm): WeatherEvent | null {
  const weather = getWeatherForSeason(farm.season)
  if (!weather) return null
  const seasonDay = farm.day
  if (seasonDay >= weather.startDay && seasonDay < weather.startDay + weather.durationDays) {
    return weather
  }
  return null
}

export default function Hud({ farm, scores }: HudProps) {
  const weather = getCurrentWeather(farm)

  return (
    <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur-md p-5 rounded-xl border border-white/20 shadow-2xl min-w-[280px]">
      <div className="text-xs text-gray-300 mb-3 uppercase tracking-wider font-semibold border-b border-white/10 pb-1">
        Terre & Troupeau
      </div>

      {/* Time info */}
      <div className="mb-4">
        <div className="text-sm text-gray-200 font-medium">
          Année {farm.year} &nbsp;|&nbsp;
          {farm.season.charAt(0).toUpperCase() + farm.season.slice(1)} &nbsp;|&nbsp;
          Jour {farm.day + 1}/30
        </div>
      </div>

      {/* Scores */}
      <div className="flex gap-3 mb-4">
        <ScoreCard label="Profit" value={scores.profit} color="#feca57" />
        <ScoreCard label="Sol" value={scores.soilHealth} color="#2d6a4f" />
        <ScoreCard label="Biodiv." value={scores.biodiversity} color="#48bb78" />
        <ScoreCard label="Carbone" value={scores.carbon} color="#718096" />
      </div>

      {/* Treasury */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-400">Trésorerie</span>
        <span className={`text-lg font-bold ${farm.treasury < 0 ? 'text-red-400' : 'text-yellow-300'}`}>
          {farm.treasury.toFixed(0)} €
        </span>
      </div>

      {/* Weather */}
      {weather && (
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Météo</span>
            <span className="text-xs font-medium text-yellow-200">
              {WEATHER_LABELS[weather.type]} (sévérité {weather.severity})
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function ScoreCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</div>
      <div className="text-lg font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  )
}
