'use client'

import { useEffect, useRef } from 'react'
import type { Farm, Field } from '@/lib/simulation/types'

interface CanvasGameProps {
  farm: Farm
  selectedFieldId: string | null
  onSelectField: (id: string) => void
}

interface PlotRect {
  field: Field
  x: number
  y: number
  w: number
  h: number
}

const CROP_COLORS: Record<string, string> = {
  wheat: '#e0b25a',
  maize: '#e8a13a',
  legume: '#6fbf73',
  rapeseed: '#e2b04a',
}
const CROP_SPROUT: Record<string, string> = {
  wheat: '#8fbf5a',
  maize: '#7fc25a',
  legume: '#6fd08a',
  rapeseed: '#9fd05a',
}
const SPECIES_COLORS: Record<string, string> = {
  cattle: '#c98b53',
  sheep: '#e6e2d8',
  chicken: '#e8c86a',
}

// Deterministic pseudo-random so the grass texture is stable between frames.
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function computeLayout(width: number, height: number, fields: Field[]): PlotRect[] {
  const n = fields.length
  if (n === 0) return []
  const cols = Math.min(3, Math.max(1, n))
  const rows = Math.ceil(n / cols)
  const pad = Math.min(28, Math.max(14, Math.min(width, height) * 0.045))
  const gap = Math.min(20, Math.max(10, Math.min(width, height) * 0.03))

  const cellW = (width - pad * 2 - gap * (cols - 1)) / cols
  const cellH = (height - pad * 2 - gap * (rows - 1)) / rows

  return fields.map((field, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    return {
      field,
      x: pad + col * (cellW + gap),
      y: pad + row * (cellH + gap),
      w: cellW,
      h: cellH,
    }
  })
}

function soilColor(field: Field) {
  const n = field.soil.nitrogen / 100
  const om = field.soil.organicMatter / 100
  const m = field.soil.moisture / 100
  const hue = 24 + n * 46 + om * 14
  const sat = 26 + om * 22
  const light = 20 + m * 12
  return { hue, sat, light }
}

function drawGrass(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#173d27')
  bg.addColorStop(0.55, '#123420')
  bg.addColorStop(1, '#0e2a1a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Scattered tufts / texture
  const count = Math.min(420, Math.floor((w * h) / 5200))
  for (let i = 0; i < count; i++) {
    const x = hash(i) * w
    const y = hash(i + 91.7) * h
    const a = 0.03 + hash(i + 5.3) * 0.05
    ctx.strokeStyle = `rgba(134, 239, 172, ${a})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (hash(i + 2.1) - 0.5) * 5, y - 4 - hash(i + 3.3) * 5)
    ctx.stroke()
  }

  // Soft vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, 'rgba(0,0,0,0.45)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, w, h)
}

function drawPlot(
  ctx: CanvasRenderingContext2D,
  rect: PlotRect,
  isSelected: boolean,
  isHovered: boolean,
  time: number
) {
  const { field, x, y, w, h } = rect
  const { hue, sat, light } = soilColor(field)

  ctx.save()

  // Drop shadow
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = 22
  ctx.shadowOffsetY = 10
  roundRect(ctx, x, y, w, h, 16)
  const soilGrad = ctx.createLinearGradient(x, y, x + w, y + h)
  soilGrad.addColorStop(0, `hsl(${hue}, ${sat}%, ${light + 6}%)`)
  soilGrad.addColorStop(1, `hsl(${hue - 6}, ${sat}%, ${light - 4}%)`)
  ctx.fillStyle = soilGrad
  ctx.fill()
  ctx.restore()

  // Clip content to the plot
  ctx.save()
  roundRect(ctx, x, y, w, h, 16)
  ctx.clip()

  // Furrows
  const step = Math.max(10, Math.min(18, h / 22))
  ctx.strokeStyle = 'rgba(0,0,0,0.14)'
  ctx.lineWidth = 1
  for (let fy = y + step; fy < y + h; fy += step) {
    ctx.beginPath()
    ctx.moveTo(x, fy)
    ctx.lineTo(x + w, fy)
    ctx.stroke()
  }
  // Light highlights between furrows
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'
  for (let fy = y + step / 2; fy < y + h; fy += step) {
    ctx.beginPath()
    ctx.moveTo(x, fy)
    ctx.lineTo(x + w, fy)
    ctx.stroke()
  }

  // Cover crop carpet
  if (field.coverCrop) {
    const dots = Math.min(240, Math.floor((w * h) / 900))
    for (let i = 0; i < dots; i++) {
      const px = x + 10 + hash(i + 1.1) * (w - 20)
      const py = y + 10 + hash(i + 7.7) * (h - 20)
      const g = 120 + Math.floor(hash(i + 3.1) * 60)
      ctx.fillStyle = `rgba(${60}, ${g}, ${70}, 0.5)`
      ctx.fillRect(px, py, 2.5, 2.5)
    }
  }

  // Crops
  if (field.crop) {
    drawCrop(ctx, rect, field)
  }

  // Hedgerow along the top edge
  if (field.hedgerow) {
    const bushR = Math.max(6, Math.min(12, h * 0.05))
    for (let bx = x + bushR; bx < x + w - bushR; bx += bushR * 1.7) {
      const jitter = (hash(bx) - 0.5) * 4
      ctx.beginPath()
      ctx.fillStyle = '#1f5c34'
      ctx.arc(bx, y + bushR * 0.7 + jitter, bushR, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.fillStyle = '#2e7d45'
      ctx.arc(bx - bushR * 0.3, y + bushR * 0.4 + jitter, bushR * 0.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()

  // Border
  ctx.save()
  roundRect(ctx, x, y, w, h, 16)
  ctx.lineWidth = isSelected ? 3 : 1.5
  if (isSelected) {
    ctx.strokeStyle = '#f4c95d'
    ctx.shadowColor = 'rgba(244,201,93,0.65)'
    ctx.shadowBlur = 18
  } else if (isHovered) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.shadowColor = 'rgba(0,0,0,0.4)'
    ctx.shadowBlur = 8
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'
    ctx.shadowColor = 'transparent'
  }
  ctx.stroke()
  ctx.restore()

  // Selection corner accents
  if (isSelected) {
    const pulse = 0.55 + Math.sin(time / 300) * 0.25
    ctx.save()
    ctx.strokeStyle = `rgba(244, 201, 93, ${pulse + 0.2})`
    ctx.lineWidth = 3
    const c = 16
    const corners: [number, number, number, number][] = [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ]
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath()
      ctx.moveTo(cx, cy + dy * c)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx + dx * c, cy)
      ctx.stroke()
    }
    ctx.restore()
  }

  drawLabels(ctx, rect, isSelected)
}

function drawCrop(ctx: CanvasRenderingContext2D, rect: PlotRect, field: Field) {
  const crop = field.crop!
  const { x, y, w, h } = rect
  const p = Math.max(0, Math.min(1, crop.growthStage / 100))
  const color = CROP_COLORS[crop.variety.id] ?? '#6fbf73'
  const sprout = CROP_SPROUT[crop.variety.id] ?? '#6fd08a'

  const insetX = Math.max(14, w * 0.06)
  const insetY = Math.max(18, h * 0.08)
  const usableW = w - insetX * 2
  const usableH = h - insetY * 2

  const spacing = Math.max(16, Math.min(30, usableW / 9))
  const cols = Math.max(2, Math.floor(usableW / spacing))
  const rows = Math.max(2, Math.floor(usableH / spacing))

  const plantH = (6 + 20 * p) * Math.min(1.4, Math.max(0.7, h / 360))
  const stemColor = sprout

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jx = (hash(r * 13 + c * 7 + 1) - 0.5) * spacing * 0.5
      const jy = (hash(r * 5 + c * 11 + 2) - 0.5) * spacing * 0.4
      const px = x + insetX + (c + 0.5) * (usableW / cols) + jx
      const py = y + insetY + (r + 0.5) * (usableH / rows) + jy

      // stem
      ctx.strokeStyle = stemColor
      ctx.globalAlpha = 0.5 + p * 0.5
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(px + (hash(r + c) - 0.5) * 2, py - plantH * 0.6)
      ctx.stroke()

      // head / leaves
      if (p > 0.35) {
        ctx.fillStyle = color
        ctx.globalAlpha = 0.85
        ctx.beginPath()
        ctx.arc(px, py - plantH * 0.62, 1.6 + p * 2.2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillStyle = sprout
        ctx.globalAlpha = 0.8
        ctx.beginPath()
        ctx.ellipse(px, py - 1, 2.2, 1.3, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  ctx.globalAlpha = 1

  // Growth bar
  const barW = w - insetX * 2
  const barH = 6
  const barX = x + insetX
  const barY = y + h - 16
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  roundRect(ctx, barX, barY, barW, barH, 3)
  ctx.fill()

  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0)
  grad.addColorStop(0, '#5bd68a')
  grad.addColorStop(1, color)
  ctx.fillStyle = grad
  roundRect(ctx, barX, barY, Math.max(3, barW * p), barH, 3)
  ctx.fill()

  // Mature badge
  if (crop.growthStage >= 100) {
    ctx.font = '600 10px Inter, sans-serif'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    const label = 'PRÊT'
    const tw = ctx.measureText(label).width + 14
    ctx.fillStyle = 'rgba(54, 181, 106, 0.92)'
    roundRect(ctx, barX + barW - tw, barY - 20, tw, 15, 7)
    ctx.fill()
    ctx.fillStyle = '#06130b'
    ctx.fillText(label, barX + barW - 7, barY - 12)
  }
}

function drawLabels(ctx: CanvasRenderingContext2D, rect: PlotRect, isSelected: boolean) {
  const { field, x, y, w } = rect
  const index = Number(field.id.replace(/\D/g, '')) || 0
  const title = `Parcelle ${index}`
  const subtitle = `${field.size} ha · ${field.crop ? 'cultivée' : field.coverCrop ? 'couvert' : 'au repos'}`

  ctx.save()
  ctx.font = '700 12px Inter, sans-serif'
  const tw = Math.max(ctx.measureText(title).width, ctx.measureText(subtitle).width) + 20

  const pillX = x + 10
  const pillY = y + 10
  ctx.fillStyle = isSelected ? 'rgba(244,201,93,0.92)' : 'rgba(6,19,11,0.62)'
  roundRect(ctx, pillX, pillY, tw, 34, 9)
  ctx.fill()

  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillStyle = isSelected ? '#241a04' : '#eaf5ee'
  ctx.fillText(title, pillX + 10, pillY + 5)
  ctx.font = '500 10px Inter, sans-serif'
  ctx.fillStyle = isSelected ? 'rgba(36,26,4,0.75)' : 'rgba(159,179,167,0.95)'
  ctx.fillText(subtitle, pillX + 10, pillY + 20)
  ctx.restore()

  // Soil stat pills bottom-left
  ctx.save()
  ctx.font = '600 10px Inter, sans-serif'
  const stats = [
    { k: 'N', v: Math.round(field.soil.nitrogen) },
    { k: 'H₂O', v: Math.round(field.soil.moisture) },
    { k: 'MO', v: Math.round(field.soil.organicMatter) },
  ]
  let sx = x + 10
  const sy = y + rect.h - 40
  for (const s of stats) {
    const label = `${s.k} ${s.v}`
    const sw = ctx.measureText(label).width + 12
    ctx.fillStyle = 'rgba(6,19,11,0.55)'
    roundRect(ctx, sx, sy, sw, 16, 5)
    ctx.fill()
    ctx.fillStyle = 'rgba(234,245,238,0.85)'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, sx + 6, sy + 8)
    sx += sw + 5
  }
  ctx.restore()
}

function drawLivestock(ctx: CanvasRenderingContext2D, rect: PlotRect, farm: Farm) {
  const { field, x, y, w, h } = rect
  const animals = farm.livestock.filter((a) => a.currentPaddock?.id === field.id)
  if (animals.length === 0) return

  const cx = x + w * 0.72
  const cy = y + h * 0.5
  let offset = 0
  for (const animal of animals) {
    const color = SPECIES_COLORS[animal.species] ?? '#c9c2b8'
    const show = Math.min(5, Math.max(1, Math.round(animal.count / 2)))
    for (let i = 0; i < show; i++) {
      const ax = cx + (hash(offset + i) - 0.5) * 40
      const ay = cy + (hash(offset + i + 3) - 0.5) * 46
      // body
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(ax, ay, 7, 4.5, 0, 0, Math.PI * 2)
      ctx.fill()
      // head
      ctx.beginPath()
      ctx.arc(ax + 6, ay - 2, 3.2, 0, Math.PI * 2)
      ctx.fill()
      // eye
      ctx.fillStyle = 'rgba(0,0,0,0.55)'
      ctx.beginPath()
      ctx.arc(ax + 7, ay - 3, 0.9, 0, Math.PI * 2)
      ctx.fill()
    }
    // count badge
    const label = `×${animal.count}`
    ctx.font = '700 10px Inter, sans-serif'
    const bw = ctx.measureText(label).width + 12
    ctx.fillStyle = 'rgba(6,19,11,0.7)'
    roundRect(ctx, cx - bw / 2, cy + 34, bw, 16, 6)
    ctx.fill()
    ctx.fillStyle = '#eaf5ee'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, cx, cy + 42)
    offset += 10
  }
}

export default function GameCanvas({ farm, selectedFieldId, onSelectField }: CanvasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const farmRef = useRef(farm)
  const selectedRef = useRef(selectedFieldId)
  const hoverRef = useRef<string | null>(null)

  farmRef.current = farm
  selectedRef.current = selectedFieldId

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0

    const draw = (time: number) => {
      const parent = canvas.parentElement
      if (!parent) {
        raf = requestAnimationFrame(draw)
        return
      }
      const cw = parent.clientWidth
      const ch = parent.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)

      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr)
        canvas.height = Math.round(ch * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)

      drawGrass(ctx, cw, ch)

      const rects = computeLayout(cw, ch, farmRef.current.fields)
      for (const rect of rects) {
        drawPlot(
          ctx,
          rect,
          rect.field.id === selectedRef.current,
          rect.field.id === hoverRef.current,
          time
        )
      }
      for (const rect of rects) {
        drawLivestock(ctx, rect, farmRef.current)
      }

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  const hitTest = (clientX: number, clientY: number): Field | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const parent = canvas.parentElement
    if (!parent) return null
    const rect = canvas.getBoundingClientRect()
    const px = clientX - rect.left
    const py = clientY - rect.top
    const rects = computeLayout(parent.clientWidth, parent.clientHeight, farm.fields)
    for (const r of rects) {
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r.field
    }
    return null
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        onPointerMove={(e) => {
          const hit = hitTest(e.clientX, e.clientY)
          hoverRef.current = hit?.id ?? null
          e.currentTarget.style.cursor = hit ? 'pointer' : 'default'
        }}
        onPointerLeave={() => {
          hoverRef.current = null
        }}
        onClick={(e) => {
          const hit = hitTest(e.clientX, e.clientY)
          if (hit) onSelectField(hit.id)
        }}
      />
      {/* Legend overlay */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap gap-2">
        <span className="chip bg-pasture-950/70 text-[10px] text-slate-300">🖱️ Cliquez une parcelle</span>
        <span className="chip bg-pasture-950/70 text-[10px] text-slate-300">🌱 Semez en saison</span>
        <span className="chip bg-pasture-950/70 text-[10px] text-slate-300">🍀 Couvert = sol + carbone</span>
      </div>
    </div>
  )
}
