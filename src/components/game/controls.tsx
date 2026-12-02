'use client'

import { useState } from 'react'
import { createInitialFarm, advanceDay, plantCrop, harvestField, calculateScores } from '@/lib/simulation'
import type { Farm } from '@/lib/simulation/types'

interface ControlsProps {}

export default function Controls(_: ControlsProps) {
  const [farm, setFarm] = useState<Farm>(() => createInitialFarm('Ferme de Trabelsi'))
  const [scores, setScores] = useState(() => calculateScores(farm))
  const [message, setMessage] = useState('')

  const handleNextDay = () => {
    const next = advanceDay(farm)
    setFarm(next)
    setScores(calculateScores(next))
    setMessage(`Jour avancé — {next.season}, jour ${next.day}`)
  }

  const handlePlant = (varietyId: string) => {
    const fieldId = farm.fields[0]?.id
    if (!fieldId) {
      setMessage('Aucun champ disponible')
      return
    }
    try {
      const next = plantCrop(farm, fieldId, varietyId)
      setFarm(next)
      setScores(calculateScores(next))
      setMessage(`${varietyId} planté sur ${fieldId}`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }

  const handleHarvest = (fieldId: string) => {
    try {
      const next = harvestField(farm, fieldId)
      setFarm(next)
      setScores(calculateScores(next))
      setMessage(`Récolte sur ${fieldId}`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }

  return (
    <div className="absolute bottom-4 right-4 z-10 bg-black/80 backdrop-blur p-4 rounded-lg border border-white/20 w-64">
      <div className="text-xs text-gray-300 mb-2 uppercase tracking-wider">Contrôles</div>

      <div className="mb-3">
        <button
          onClick={handleNextDay}
          className="w-full bg-farm-green hover:bg-green-600 text-white py-2 rounded text-sm transition"
        >
          Jour suivant →
        </button>
      </div>

      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-1">Planter</div>
        <div className="flex gap-2">
          {['wheat', 'maize', 'legume', 'rapeseed'].map((v) => (
            <button
              key={v}
              onClick={() => handlePlant(v)}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white py-1 rounded text-xs border border-white/20 transition"
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-1">Récolter</div>
        <div className="flex gap-2">
          {farm.fields.map((f) => (
            <button
              key={f.id}
              onClick={() => handleHarvest(f.id)}
              disabled={!f.crop}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white py-1 rounded text-xs border border-white/20 transition disabled:opacity-50"
            >
              {f.id}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="mt-3 text-xs text-yellow-200 bg-yellow-900/30 p-2 rounded border border-yellow-500/30">
          {message}
        </div>
      )}
    </div>
  )
}
