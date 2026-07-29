export function drawWaveform(ctx, width, height, data, options = {}) {
  const dpr = window.devicePixelRatio || 1
  const {
    color = '#00ff88',
    intensity = 1,
    offset = 0,
    scale = 1,
    triggerLevel = null
  } = options

  const len = data.length
  if (len === 0) return

  ctx.save()
  ctx.scale(1 / dpr, 1 / dpr)

  const w = width * dpr
  const h = height * dpr
  const midY = h / 2 + offset * (h / 2)
  const amp = (h / 2) * scale

  ctx.globalAlpha = Math.max(0.05, Math.min(1, intensity))
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.beginPath()

  const sliceWidth = w / len

  for (let i = 0; i < len; i++) {
    const v = data[i]
    const x = i * sliceWidth
    const y = midY - v * amp

    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }

  ctx.stroke()

  if (triggerLevel !== null) {
    const trigY = midY - triggerLevel * amp
    ctx.strokeStyle = 'rgba(255, 255, 0, 0.4)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(0, trigY)
    ctx.lineTo(w, trigY)
    ctx.stroke()
    ctx.setLineDash([])
  }

  ctx.restore()
}
