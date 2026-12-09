'use client'

import { useMemo, useState } from 'react'
import {
  advanceDay,
  plantCrop,
  harvestField,
  fertilize,
  irrigate,
  plantCoverCrop,
  removeCoverCrop,
  addHedgerow,
  movePaddock,
  purchaseEquipment,
  purchaseLivestock,
  type Farm,
} from '@/lib/simulation'
import { CROP_VARIETIES } from '@/lib/simulation/crop-varieties'

type Tone = 'ok' | 'err' | 'info'

interface ControlsProps {
  farm: Farm
  onFarmChange: (nextFarm: Farm) => void
  selectedFieldId: string | null
  onSelectField: (id: string) => void
  onNotify: (text: string, tone?: Tone) => void
  /** When true, every action is disabled (game won/lost). */
  gameOver?: boolean
}

const SHORT_NAMES: Record<string, string> = {
  wheat: 'Blé',
  maize: 'Maïs',
  legume: 'Légumineuse',
  rapeseed: 'Colza',
}

const CROP_EMOJI: Record<string, string> = {
  wheat: '🌾',
  maize: '🌽',
  legume: '🫘',
  rapeseed: '🌻',
}

const SEASON_FR: Record<Farm['season'], string> = {
  spring: 'Printemps',
  summer: 'Été',
  autumn: 'Automne',
  winter: 'Hiver',
}

export default function Controls({
  farm,
  onFarmChange,
  selectedFieldId,
  onSelectField,
  onNotify,
  gameOver = false,
}: ControlsProps) {
  const [pending, setPending] = useState(false)

  const selectedField = useMemo(
    () => farm.fields.find((f) => f.id === selectedFieldId) ?? null,
    [farm.fields, selectedFieldId]
  )

  const varieties = useMemo(() => Object.values(CROP_VARIETIES), [])
  const tractorOwned = farm.equipment.some((e) => e.id === 'tractor' && e.owned)
  const irrigationOwned = farm.equipment.some((e) => e.id === 'irrigation' && e.owned)
  const hasLivestock = farm.livestock.length > 0
  const daysToSeasonEnd = 30 - farm.day

  const run = (fn: () => Farm, success: string | ((next: Farm) => string)) => {
    setPending(true)
    try {
      const next = fn()
      onFarmChange(next)
      onNotify(typeof success === 'function' ? success(next) : success, 'ok')
    } catch (error) {
      onNotify(error instanceof Error ? error.message : 'Action impossible', 'err')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {gameOver && (
        <div className="rounded-xl border border-sun/30 bg-sun/10 px-3 py-2 text-[11px] leading-snug text-sun">
          ⏹️ Partie terminée — les actions sont désactivées. Utilisez « Recommencer » sur
          l’écran de fin.
        </div>
      )}

      <fieldset
        disabled={gameOver}
        className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0"
      >
        {/* Time */}
        <section className="panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="section-label">Temps</div>
            <span className="text-[11px] text-mist">
              {daysToSeasonEnd} j avant {SEASON_FR[nextSeason(farm.season)]}
            </span>
          </div>
          <button
            className="btn-primary w-full py-3 text-sm"
            disabled={pending}
            onClick={() => {
              run(
                () => advanceDay(farm),
                (next) => `Jour suivant — ${SEASON_FR[next.season]}, jour ${next.day + 1}`
              )
            }}
          >
            <span>▶</span> Jour suivant
          </button>
        </section>

      {/* Selected parcel */}
      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="section-label">Parcelle sélectionnée</div>
          {selectedField && (
            <span className="chip border-sun/30 py-0.5 text-sun">
              {farm.fields.findIndex((f) => f.id === selectedField.id) + 1}
            </span>
          )}
        </div>

        {!selectedField ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center text-xs text-mist">
            Aucune parcelle sélectionnée.
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {farm.fields.map((f, i) => (
                <button
                  key={f.id}
                  onClick={() => onSelectField(f.id)}
                  className="btn-ghost px-2.5 py-1 text-xs"
                >
                  Parcelle {i + 1}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Planting */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-slate-400">Planter</span>
                <span className="text-[10px] text-mist">Semences · 100 €</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {varieties.map((v) => {
                  const compatible = v.seasonCompatibility.includes(farm.season)
                  const unlocked = farm.seedBank.includes(v.id)
                  const busy = Boolean(selectedField.crop) || Boolean(selectedField.coverCrop)
                  const disabled = !compatible || !unlocked || busy
                  const reason = busy
                    ? 'Parcelle déjà occupée'
                    : !unlocked
                      ? 'Variété non débloquée'
                      : !compatible
                        ? `Hors saison (${v.seasonCompatibility.map((s) => SEASON_FR[s]).join(', ')})`
                        : ''
                  return (
                    <button
                      key={v.id}
                      disabled={disabled}
                      title={reason || `Planter du ${SHORT_NAMES[v.id]}`}
                      onClick={() =>
                        run(
                          () => plantCrop(farm, selectedField.id, v.id),
                          `${SHORT_NAMES[v.id]} semé sur la parcelle ${
                            farm.fields.findIndex((f) => f.id === selectedField.id) + 1
                          }`
                        )
                      }
                      className={`btn flex-col gap-0.5 rounded-xl border py-2 text-xs ${
                        disabled
                          ? 'border-white/10 bg-white/5 text-slate-500'
                          : 'border-leaf-400/30 bg-leaf-500/10 text-leaf-300 hover:bg-leaf-500/20'
                      }`}
                    >
                      <span className="text-base leading-none">{CROP_EMOJI[v.id]}</span>
                      <span>{SHORT_NAMES[v.id]}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Management */}
            <div className="grid grid-cols-2 gap-1.5">
              <ActionBtn
                label={selectedField.crop ? 'Récolter' : 'Récolter'}
                icon="🧺"
                disabled={
                  !selectedField.crop || selectedField.crop.growthStage < 100 || pending
                }
                title={
                  !selectedField.crop
                    ? 'Aucune culture'
                    : selectedField.crop.growthStage < 100
                      ? 'Culture non mature'
                      : 'Récolter la parcelle'
                }
                onClick={() =>
                  run(
                    () => harvestField(farm, selectedField.id),
                    `Récolte effectuée sur la parcelle ${
                      farm.fields.findIndex((f) => f.id === selectedField.id) + 1
                    }`
                  )
                }
              />
              <ActionBtn
                label="Irriguer"
                icon="💧"
                disabled={!irrigationOwned || pending}
                title={
                  !irrigationOwned
                    ? 'Matériel d’irrigation non possédé'
                    : 'Irriguer (+humidité, 30 €)'
                }
                onClick={() =>
                  run(
                    () => irrigate(farm, selectedField.id),
                    `Parcelle irriguée (-30 €)`
                  )
                }
              />
              <ActionBtn
                label="Engrais chim."
                icon="🧪"
                disabled={!tractorOwned || pending}
                title={!tractorOwned ? 'Tracteur requis' : 'Azote +15, biodiversité −4 (80 €)'}
                onClick={() =>
                  run(
                    () => fertilize(farm, selectedField.id, 'synthetic'),
                    `Engrais chimique appliqué (-80 €)`
                  )
                }
              />
              <ActionBtn
                label="Engrais organ."
                icon="🌿"
                disabled={!tractorOwned || pending}
                title={
                  !tractorOwned ? 'Tracteur requis' : 'Azote +8, matière organique +3 (120 €)'
                }
                onClick={() =>
                  run(
                    () => fertilize(farm, selectedField.id, 'organic'),
                    `Engrais organique appliqué (-120 €)`
                  )
                }
              />
              <ActionBtn
                label={selectedField.coverCrop ? 'Retirer couvert' : 'Semer couvert'}
                icon="🍀"
                disabled={Boolean(selectedField.crop) || pending}
                title={
                  selectedField.crop
                    ? 'Impossible avec une culture en place'
                    : 'Cultures couvertes : matière organique + carbone'
                }
                onClick={() =>
                  selectedField.coverCrop
                    ? run(
                        () => removeCoverCrop(farm, selectedField.id),
                        'Couvert végétal retiré'
                      )
                    : run(
                        () => plantCoverCrop(farm, selectedField.id),
                        'Couvert végétal semé'
                      )
                }
              />
              <ActionBtn
                label={selectedField.hedgerow ? 'Haie plantée' : 'Planter haie'}
                icon="🌳"
                disabled={Boolean(selectedField.hedgerow) || pending}
                title="Les haies augmentent la biodiversité"
                onClick={() =>
                  run(() => addHedgerow(farm, selectedField.id), 'Haie plantée en bordure')
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* Livestock */}
      <section className="panel p-4">
        <div className="mb-3 section-label">Élevage</div>
        {hasLivestock && selectedField ? (
          <button
            className="btn-ghost w-full py-2.5"
            disabled={pending || farm.livestock[0].currentPaddock?.id === selectedField.id}
            title={
              farm.livestock[0].currentPaddock?.id === selectedField.id
                ? 'Le troupeau est déjà sur cette parcelle'
                : 'Déplacer le troupeau vers la parcelle sélectionnée'
            }
            onClick={() =>
              run(
                () => movePaddock(farm, farm.livestock[0].id, selectedField.id),
                `Troupeau déplacé vers la parcelle ${
                  farm.fields.findIndex((f) => f.id === selectedField.id) + 1
                }`
              )
            }
          >
            🐄 Déplacer le troupeau ici
          </button>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] text-mist">
            Aucun troupeau pour l’instant. Utilisez les achats ci-dessous pour démarrer un
            élevage (sélectionnez d&apos;abord une parcelle).
          </div>
        )}
      </section>

      {/* Purchases */}
      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="section-label">Achats / Investissements</div>
          <span className="text-[10px] text-mist">Trésorerie : {Math.round(farm.treasury)} €</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          <ActionBtn
            label="Acheter irrigation (500 €)"
            icon="🚿"
            disabled={pending || irrigationOwned}
            title={
              irrigationOwned
                ? 'Irrigation déjà possédée'
                : 'Acheter le matériel d’irrigation (500 €)'
            }
            onClick={() =>
              run(
                () => purchaseEquipment(farm, 'irrigation'),
                'Irrigation achetée (-500 €)'
              )
            }
          />
          <ActionBtn
            label="Acheter 2 vaches (300 €)"
            icon="🐄"
            disabled={pending || !selectedField}
            title={
              !selectedField
                ? 'Sélectionnez une parcelle pour installer le troupeau'
                : 'Acheter 2 vaches et les placer sur la parcelle sélectionnée (300 €)'
            }
            onClick={() => {
              if (!selectedField) {
                onNotify('Sélectionnez une parcelle avant d’acheter du bétail.', 'info')
                return
              }
              run(
                () => purchaseLivestock(farm, 'cattle', 2, selectedField.id),
                `2 vaches achetées et placées sur la parcelle ${
                  farm.fields.findIndex((f) => f.id === selectedField.id) + 1
                } (-300 €)`
              )
            }}
          />
          <ActionBtn
            label="Acheter 5 moutons (300 €)"
            icon="🐑"
            disabled={pending || !selectedField}
            title={
              !selectedField
                ? 'Sélectionnez une parcelle pour installer le troupeau'
                : 'Acheter 5 moutons et les placer sur la parcelle sélectionnée (300 €)'
            }
            onClick={() => {
              if (!selectedField) {
                onNotify('Sélectionnez une parcelle avant d’acheter du bétail.', 'info')
                return
              }
              run(
                () => purchaseLivestock(farm, 'sheep', 5, selectedField.id),
                `5 moutons achetés et placés sur la parcelle ${
                  farm.fields.findIndex((f) => f.id === selectedField.id) + 1
                } (-300 €)`
              )
            }}
          />
        </div>
        {!selectedField && (
          <div className="mt-2 text-[10px] text-mist">
            Sélectionnez une parcelle pour acheter du bétail.
          </div>
        )}
      </section>

      </fieldset>

      {/* Legend */}
      <div className="px-1 text-[10px] leading-relaxed text-mist">
        Astuce : chaque action modifie plusieurs indicateurs à la fois. Cherchez l&apos;équilibre
        entre profit, sol, biodiversité et carbone.
      </div>
    </div>
  )
}

function nextSeason(season: Farm['season']): Farm['season'] {
  const order: Farm['season'][] = ['spring', 'summer', 'autumn', 'winter']
  return order[(order.indexOf(season) + 1) % order.length]
}

function ActionBtn({
  label,
  icon,
  disabled,
  title,
  onClick,
}: {
  label: string
  icon: string
  disabled?: boolean
  title?: string
  onClick: () => void
}) {
  return (
    <button
      className="btn flex-col gap-0.5 rounded-xl border border-white/10 bg-white/5 py-2 text-[11px] text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
      disabled={disabled}
      title={title}
      onClick={onClick}
    >
      <span className="text-base leading-none">{icon}</span>
      <span className="text-center leading-tight">{label}</span>
    </button>
  )
}
