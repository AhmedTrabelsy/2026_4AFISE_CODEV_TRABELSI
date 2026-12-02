'use client'

import { useEffect, useRef, useState } from 'react'
import type { Farm } from '@/lib/simulation/types'

interface CanvasGameProps {
  farm: Farm
}

export default function CanvasGame({ farm }: CanvasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [, setRender] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Resize canvas to fill available space
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      // Clear
      ctx.fillStyle = '#87CEEB' // sky blue
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw fields
      for (const field of farm.fields) {
        ctx.fillStyle = field.crop ? '#2d6a4f' : '#8b4513'
        ctx.beginPath()
        ctx.arc(field.x, field.y, field.size * 15, 0, Math.PI * 2)
        ctx.fill()

        // Field label
        ctx.fillStyle = '#fff'
        ctx.font = '14px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(field.id, field.x, field.y + 5)

        // Crop progress indicator
        if (field.crop) {
          ctx.fillStyle = '#feca57'
          ctx.fillRect(field.x - 20, field.y - 40, 40 * (field.crop.growthStage / 100), 6)
        }
      }

      // Draw livestock
      for (const animal of farm.livestock) {
        ctx.fillStyle = '#d62828'
        ctx.beginPath()
        ctx.arc(
          animal.currentPaddock ? animal.currentPaddock.x : canvas.width / 2,
          animal.currentPaddock ? animal.currentPaddock.y : canvas.height / 2,
          10,
          0,
          Math.PI * 2
        )
        ctx.fill()
      }

      setRender((r) => r + 1)
      requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
    }
  }, [farm])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
