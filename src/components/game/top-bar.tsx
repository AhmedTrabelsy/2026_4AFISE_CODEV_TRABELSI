"use client"

import type { Farm, GameScores, WeatherEvent } from "@/lib/simulation/types"

interface TopBarProps {
  farm: Farm
  scores: GameScores
  profileName?: string
  saveStatus?: "saved" | "saving" | "error" | "idle"
  onOpenGuide?: () => void
  onChangeUser?: () => void
}

const SEASON_META: Record<Farm["season"], { fr: string; icon: string; tint: string }> = {
  spring: { fr: "Printemps", icon: "🌸", tint: "text-leaf-300" },
  summer: { fr: "Été", icon: "☀️", tint: "text-amber-300" },
  autumn: { fr: "Automne", icon: "🍂", tint: "text-orange-300" },
  winter: { fr: "Hiver", icon: "❄️", tint: "text-sky-300" },
}

const WEATHER_META: Record<string, { fr: string; icon: string }> = {
  normal: { fr: "Ciel dégagé", icon: "⛅" },
  frost: { fr: "Gel", icon: "🧊" },
  heatwave: { fr: "Canicule", icon: "🔥" },
  heavyRain: { fr: "Forte pluie", icon: "🌧️" },
  drought: { fr: "Sécheresse", icon: "🏜️" },
}

function formatMoney(value: number): string {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 0 })
}

function currentWeather(farm: Farm): WeatherEvent | null {
  return farm.weatherEvents[0] ?? null
}

export default function TopBar({ farm, scores, profileName, saveStatus = "idle", onOpenGuide, onChangeUser }: TopBarProps) {
  const season = SEASON_META[farm.season]
  const weather = currentWeather(farm)
  const weatherMeta = weather ? WEATHER_META[weather.type] : WEATHER_META.normal
  const dayProgress = Math.round(((farm.day + 1) / 30) * 100)

  const saveLabel = saveStatus === "saving" ? "Sauvegarde..." : saveStatus === "saved" ? "Sauvegardé" : saveStatus === "error" ? "Erreur sauvegarde" : ""
  const saveColor = saveStatus === "saving" ? "text-amber-300" : saveStatus === "saved" ? "text-leaf-300" : saveStatus === "error" ? "text-red-300" : "text-slate-500"

  return (
    <header className="z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-pasture-900/80 px-5 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-leaf-500 to-leaf-700 text-xl shadow-lg">🚜</div>
        <div className="leading-tight">
          <div className="text-base font-bold tracking-tight text-white">Terre &amp; Troupeau</div>
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-mist">
            {profileName ? `Joueur : ${profileName}` : "Regenerative Farm Steward"}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="chip gap-2 py-1.5">
          <span className={season.tint}>{season.icon}</span>
          <span className="text-slate-200">{season.fr}</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">Jour {farm.day + 1}/30</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">An {farm.year}</span>
        </div>
        <div className="hidden w-28 items-center gap-1 sm:flex" title={`Progression de la saison ${dayProgress}%`}>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-leaf-500 to-sun transition-all" style={{ width: `${dayProgress}%` }} />
          </div>
        </div>
        <div className={`chip gap-2 py-1.5 ${weather ? "border-amber-400/30 text-amber-200" : "text-slate-300"}`} title={weather ? `Sévérité ${weather.severity}/100` : "Aucun événement actif"}>
          <span>{weatherMeta.icon}</span>
          <span>{weatherMeta.fr}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {saveLabel && <span className={`text-xs ${saveColor}`}>{saveLabel}</span>}
        {onOpenGuide && <button onClick={onOpenGuide} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm hover:bg-white/10" title="Guide">? Guide</button>}
        {onChangeUser && <button onClick={onChangeUser} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm hover:bg-white/10" title="Changer d'utilisateur">Changer</button>}
        <div className="flex items-center gap-2 rounded-xl border border-sun/30 bg-sun/10 px-3 py-1.5">
          <span className="text-sm">💰</span>
          <span className={`text-lg font-bold tabular-nums ${farm.treasury < 0 ? "text-red-400" : "text-sun"}`}>{formatMoney(farm.treasury)} €</span>
          <span className="hidden text-[10px] uppercase tracking-wider text-mist md:inline">trésorerie</span>
        </div>
      </div>

      <span className="sr-only">Profit {scores.profit}, Sol {scores.soilHealth}, Biodiversité {scores.biodiversity}, Carbone {scores.carbon}</span>
    </header>
  )
}
