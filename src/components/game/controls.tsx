'use client'

import { useState } from 'react'
import { advanceDay, plantCrop, harvestField, type Farm } from '@/lib/simulation'

interface ControlsProps {
  farm: Farm
  onFarmChange: (nextFarm: Farm) => void
}

const VARIETY_IDS: string[] = ['wheat', 'maize', 'legume', 'rapeseed']

export default function Controls({ farm, onFarmChange }: ControlsProps) {
  const [message, setMessage] = useState('')

  const handleNextDay = () => {
    const next = advanceDay(farm)
    onFarmChange(next)
    setMessage(
      `Jour avancé — ${next.season.charAt(0).toUpperCase() + next.season.slice(1)}, jour ${next.day}, année ${next.year}`
    )
  }

  const handlePlant = (varietyId: string) => {
    // Select the first field without a crop, or the first field if all are empty
    const targetField = farm.fields.find((f) => !f.crop) ?? farm.fields[0]
    if (!targetField) {
      setMessage('Aucun champ disponible')
      return
    }
    try {
      const next = plantCrop(farm, targetField.id, varietyId)
      onFarmChange(next)
      setMessage(`${getVarietyName(varietyId)} planté sur ${targetField.id}`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }

  const handleHarvest = (fieldId: string) => {
    try {
      const next = harvestField(farm, fieldId)
      onFarmChange(next)
      setMessage(`Récolte sur ${fieldId}`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }

  const handleMovePaddock = () => {
    const animal = farm.livestock.find((a) => a.currentPaddock)
    if (!animal) {
      setMessage('Aucun animal en pâturage à déplacer')
      return
    }
    const currentPaddockId = animal.currentPaddock?.id
    const targetField = farm.fields.find((f) => f.id !== currentPaddockId)
    if (!targetField) {
      setMessage('Aucun autre paddock disponible')
      return
    }
    const next = { ...farm }
    next.livestock = farm.livestock.map((a) =>
      a.id === animal.id
        ? { ...a, currentPaddock: targetField, daysInPaddock: 0 }
        : a
    )
    onFarmChange(next)
    setMessage(`${animal.species} (x${animal.count}) déplacé vers ${targetField.id}`)
  }

  return (
    <div className="absolute bottom-4 right-4 z-10 bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/20 w-72 shadow-2xl">
      <div className="text-xs text-gray-300 mb-3 uppercase tracking-wider font-semibold border-b border-white/10 pb-1">
        Contrôles
      </div>

      {/* Next Day */}
      <div className="mb-3">
        <button
          onClick={handleNextDay}
          className="w-full bg-farm-green hover:bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium transition shadow-sm flex items-center justify-center gap-1"
        >
          <span>▶</span> Jour suivant
        </button>
      </div>

      {/* Plant Crop */}
      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-2">Planter une culture</div>
        <div className="grid grid-cols-2 gap-1.5">
          {VARIETY_IDS.map((v) => (
            <button
              key={v}
              onClick={() => handlePlant(v)}
              disabled={!farm.fields.find((f) => !f.crop)}
              className="bg-white/10 hover:bg-white/20 text-white py-1.5 rounded text-xs border border-white/20 transition disabled:opacity-40 disabled:cursor-not-allowed capitalize"
            >
              {getVarietyName(v)}
            </button>
          ))}
        </div>
        <div className="text-[10px] text-gray-500 mt-1">
          Champ cible : premier champ libre
        </div>
      </div>

      {/* Harvest */}
      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-2">Récolter un champ</div>
        <div className="space-y-1">
          {farm.fields.map((f) => (
            <button
              key={f.id}
              onClick={() => handleHarvest(f.id)}
              disabled={!f.crop || f.crop.growthStage < 100}
              className="w-full bg-white/10 hover:bg-white/20 text-white py-1.5 rounded text-xs border border-white/20 transition disabled:opacity-40 disabled:cursor-not-allowed text-left pl-2 pr-4 flex justify-between items-center"
            >
              <span>{f.id}</span>
              <span className="text-[10px]">
                {f.crop ? `🌱 ${f.crop.growthStage}%` : '—'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Move Paddock */}
      <div className="mb-3">
        <button
          onClick={handleMovePaddock}
          disabled={farm.livestock.length === 0}
          className="w-full bg-farm-soil hover:bg-brown-600 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1"
        >
          <span>🐄</span> Déplacer paddock
        </button>
      </div>

      {message && (
        <div className="mt-3 text-xs text-yellow-200 bg-yellow-900/30 p-2 rounded border border-yellow-500/30">
          {message}
        </div>
      )}
    </div>
  )
}

function getVarietyName(varietyId: string): string {
  const names: Record<string, string> = {
    wheat: 'Blé',
    maize: 'Maïs',
    legume: 'Légumineuse',
    rapeseed: 'Colza',
  }
  return names[varietyId] ?? varietyId
}
