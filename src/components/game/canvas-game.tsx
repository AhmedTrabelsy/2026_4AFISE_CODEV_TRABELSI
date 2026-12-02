'use client'

import { useEffect, useRef } from 'react'
import type { Farm, SoilState } from '@/lib/simulation/types'

interface CanvasGameProps {
  farm: Farm
}

// Crop variety colors for growth bars
const CROP_COLORS: Record<string, string> = {
  wheat: '#feca57',    // yellow-gold
  maize: '#f0932b',    // orange
  legume: '#48bb78',   // green
  rapeseed: '#e17055', // orange-red
}

// Species colors for livestock
const SPECIES_COLORS: Record<string, string> = {
  cattle: '#8b4513',   // saddle brown
  sheep: '#f5f5f5',    // white
  chicken: '#ffd700',  // gold
}

function getFieldColor(soil: SoilState): string {
  // Hue shifts from brown/orange (low nitrogen) to green (high nitrogen)
  const hue = 30 + (soil.nitrogen / 100) * 70 // 30° to 100°
  // Saturation from organic matter
  const saturation = 40 + (soil.organicMatter / 100) * 40 // 40% to 80%
  // Lightness from moisture
  const lightness = 35 + (soil.moisture / 100) * 15 // 35% to 50%
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

function getSoilRingColor(soil: SoilState): string {
  // Compaction affects the ring: high compaction = redder ring
  const red = Math.min(100, 40 + soil.compaction)
  const green = Math.max(0, 100 - soil.compaction)
  return `rgba(${red}, ${green}, 40, 0.6)`
}

export default function CanvasGame({ farm }: CanvasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      // Clear — sky background
      ctx.fillStyle = '#87CEEB'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw ground
      ctx.fillStyle = '#2d6a4f'
      ctx.fillRect(0, canvas.height * 0.85, canvas.width, canvas.height * 0.15)

      // Draw fields
      for (const field of farm.fields) {
        const radius = Math.max(30, field.size * 14)

        // Field body color based on soil state
        ctx.fillStyle = getFieldColor(field.soil)
        ctx.beginPath()
        ctx.arc(field.x, field.y, radius, 0, Math.PI * 2)
        ctx.fill()

        // Soil health ring (compaction indicator)
        ctx.strokeStyle = getSoilRingColor(field.soil)
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(field.x, field.y, radius + 6, 0, Math.PI * 2)
        ctx.stroke()

        // Field label
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
        ctx.font = 'bold 12px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(field.id, field.x, field.y - radius - 12)

        // Soil state mini-label (nitrogen/moisture)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
        ctx.font = '10px sans-serif'
        ctx.fillText(
          `N:${field.soil.nitrogen} M:${field.soil.moisture}`,
          field.x,
          field.y + radius + 12
        )

        // Crop growth progress bar
        if (field.crop) {
          const barWidth = 50
          const barHeight = 7
          const barX = field.x - barWidth / 2
          const barY = field.y - radius - 28

          // Background track
          ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
          ctx.fillRect(barX, barY, barWidth, barHeight)

          // Filled progress
          const cropColor = CROP_COLORS[field.crop.variety.id] ?? '#2d6a4f'
          ctx.fillStyle = cropColor
          ctx.fillRect(
            barX,
            barY,
            barWidth * (field.crop.growthStage / 100),
            barHeight
          )

          // Crop label
          ctx.fillStyle = '#fff'
          ctx.font = 'bold 10px sans-serif'
          ctx.fillText(field.crop.variety.name, field.x, field.y - radius - 36)
        }
      }

      // Draw livestock
      for (const animal of farm.livestock) {
        const paddock = animal.currentPaddock
        if (!paddock) continue

        const radius = 8 + animal.count * 0.5
        const color = SPECIES_COLORS[animal.species] ?? '#95a5a6'

        // Animal shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
        ctx.beginPath()
        ctx.arc(paddock.x + 2, paddock.y + 2, radius, 0, Math.PI * 2)
        ctx.fill()

        // Animal body
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(paddock.x, paddock.y, radius, 0, Math.PI * 2)
        ctx.fill()

        // Animal outline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
        ctx.lineWidth = 2
        ctx.stroke()

        // Label: species + count
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 10px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.fillText(`${animal.species} ×${animal.count}`, paddock.x, paddock.y - radius - 4)

        // Health bar above animal
        const healthBarWidth = 20
        const healthBarHeight = 3
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
        ctx.fillRect(
          paddock.x - healthBarWidth / 2,
          paddock.y - radius - 10,
          healthBarWidth,
          healthBarHeight
        )
        ctx.fillStyle = animal.health > 60 ? '#48bb78' : animal.health > 30 ? '#f0932b' : '#e74c3c'
        ctx.fillRect(
          paddock.x - healthBarWidth / 2,
          paddock.y - radius - 10,
          healthBarWidth * (animal.health / 100),
          healthBarHeight
        )
      }

      requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
    }
  }, [farm])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
