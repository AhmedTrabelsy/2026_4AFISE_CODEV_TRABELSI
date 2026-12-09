'use client'

import type { Farm, Field, GameScores } from '@/lib/simulation/types'
import Objectives from './objectives'

interface HudProps {
  farm: Farm
  scores: GameScores
  selectedFieldId: string | null
}

const SCORE_META: { key: keyof GameScores; label: string; hint: string; color: string }[] = [
  { key: 'profit', label: 'Profit', hint: 'Viabilité économique', color: '#f4c95d' },
  { key: 'soilHealth', label: 'Santé du sol', hint: 'Productivité long terme', color: '#c98457' },
  { key: 'biodiversity', label: 'Biodiversité', hint: 'Résilience écosystémique', color: '#5bd68a' },
  { key: 'carbon', label: 'Carbone', hint: 'Séquestration', color: '#9fb3a7' },
]

const SHORT_NAMES: Record<string, string> = {
  wheat: 'Blé',
  maize: 'Maïs',
  legume: 'Légumineuse',
  rapeseed: 'Colza',
}

function Gauge({ value, color, label, hint }: { value: number; color: string; label: string; hint: string }) {
  const R = 28
  const C = 2 * Math.PI * R
  const clamped = Math.max(0, Math.min(100, value))
  const offset = C * (1 - clamped / 100)

  return (
    <div className="flex flex-col items-center gap-1" title={hint}>
      <div className="relative h-[72px] w-[72px]">
        <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
          <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />
          <circle
            cx="36"
            cy="36"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold tabular-nums" style={{ color }}>
            {Math.round(clamped)}
          </span>
        </div>
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
    </div>
  )
}

function StatBar({
  label,
  value,
  display,
  color,
  invert = false,
}: {
  label: string
  value: number
  display?: string
  color: string
  invert?: boolean
}) {
  const pct = Math.max(0, Math.min(100, invert ? 100 - value : value))
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-semibold tabular-nums text-slate-200">{display ?? Math.round(value)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

function FieldInspector({ farm, field }: { farm: Farm; field: Field | null }) {
  if (!field) {
    return (
      <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center text-xs text-mist">
        Cliquez sur une parcelle de la carte pour l&apos;inspecter et la sélectionner.
      </div>
    )
  }

  const index = farm.fields.findIndex((f) => f.id === field.id) + 1
  const phStatus =
    field.soil.pH < 5.5 ? 'acide' : field.soil.pH > 7.5 ? 'basique' : 'optimal'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-bold text-white">Parcelle {index}</div>
          <div className="text-[11px] text-mist">{field.size} hectares · parcelle {field.id}</div>
        </div>
        <div className="flex gap-1">
          {field.coverCrop && <span className="chip border-leaf-400/30 text-leaf-300">couvert</span>}
          {field.hedgerow && <span className="chip border-leaf-400/30 text-leaf-300">haie</span>}
        </div>
      </div>

      {field.crop ? (
        <div className="rounded-xl border border-sun/25 bg-sun/5 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-sun">
              🌱 {SHORT_NAMES[field.crop.variety.id] ?? field.crop.variety.name}
            </span>
            <span className="text-xs font-bold tabular-nums text-slate-100">
              {Math.round(field.crop.growthStage)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-leaf-500 to-sun transition-all"
              style={{ width: `${Math.min(100, field.crop.growthStage)}%` }}
            />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
            <span>
              Santé <b className="text-slate-200">{Math.round(field.crop.health)}</b>
            </span>
            <span>
              Stress eau <b className="text-slate-200">{Math.round(field.crop.waterStress)}</b>
            </span>
          </div>
          {field.crop.growthStage >= 100 && (
            <div className="mt-2 rounded-lg bg-leaf-500/15 px-2 py-1 text-center text-[11px] font-semibold text-leaf-300">
              Prêt à récolter
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] text-mist">
          Terrain nu — aucune culture en place.
        </div>
      )}

      <div className="space-y-2.5">
        <StatBar label="Azote (N)" value={field.soil.nitrogen} color="#5bd68a" />
        <StatBar label="Matière organique" value={field.soil.organicMatter} color="#c98457" />
        <StatBar label="Humidité" value={field.soil.moisture} color="#7dd3fc" />
        <StatBar
          label="Compactage"
          value={field.soil.compaction}
          color={field.soil.compaction > 55 ? '#f87171' : '#f4c95d'}
        />
        <StatBar label="Carbone" value={field.soil.carbon} color="#9fb3a7" />
        <StatBar
          label="pH"
          value={((field.soil.pH - 3) / 7) * 100}
          display={`${field.soil.pH.toFixed(1)} · ${phStatus}`}
          color={phStatus === 'optimal' ? '#5bd68a' : '#f4c95d'}
        />
      </div>
    </div>
  )
}

export default function Hud({ farm, scores, selectedFieldId }: HudProps) {
  const selectedField = farm.fields.find((f) => f.id === selectedFieldId) ?? null
  const irrigationOwned = farm.equipment.some((e) => e.id === 'irrigation' && e.owned)
  const animalCount = farm.livestock.reduce((a, b) => a + b.count, 0)
  const livestockSummary =
    farm.livestock.length === 0
      ? 'Aucun troupeau'
      : farm.livestock
          .map((l) => `${l.count} ${l.species === 'cattle' ? 'bovin(s)' : l.species === 'sheep' ? 'ovin(s)' : l.species}`)
          .join(', ')

  return (
    <div className="flex flex-col gap-3">
      {/* Scores */}
      <section className="panel p-4">
        <div className="section-label mb-3">Indicateurs de la ferme</div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-3">
          {SCORE_META.map((s) => (
            <Gauge key={s.key} value={scores[s.key]} color={s.color} label={s.label} hint={s.hint} />
          ))}
        </div>
      </section>

      {/* Farm summary */}
      <section className="panel px-4 py-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="text-center">
            <div className="text-base font-bold text-slate-100">{farm.fields.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-mist">parcelles</div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="text-center">
            <div className="text-base font-bold text-slate-100">{animalCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-mist">animaux</div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="text-center">
            <div className="text-base font-bold text-slate-100">
              {farm.equipment.filter((e) => e.owned).length}/{farm.equipment.length}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-mist">matériel</div>
          </div>
        </div>
        <div className="mt-3 space-y-1 border-t border-white/10 pt-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Irrigation</span>
            <span className={irrigationOwned ? 'font-semibold text-leaf-300' : 'text-slate-300'}>
              {irrigationOwned ? 'Oui' : 'Non'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Cheptel</span>
            <span className="text-right text-slate-200">{livestockSummary}</span>
          </div>
        </div>
      </section>

      {/* Field inspector */}
      <section className="panel p-4">
        <div className="section-label mb-3">Inspecteur de parcelle</div>
        <FieldInspector farm={farm} field={selectedField} />
      </section>

      {/* Missions / objectives */}
      <Objectives farm={farm} scores={scores} />
    </div>
  )
}
