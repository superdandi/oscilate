export function drawLissajous(ctx, width, height, dataX, dataY, options = {}) {
  const dpr = window.devicePixelRatio || 1
  const {
    color = '#00ff88',
    intensity = 1,
    scaleX = 1,
    scaleY = 1,
    offsetX = 0,
    offsetY = 0
  } = options

  const len = Math.min(dataX.length, dataY.length)
  if (len < 2) return

  ctx.save()
  ctx.scale(1 / dpr, 1 / dpr)

  const w = width * dpr
  const h = height * dpr
  const cx = w / 2
  const cy = h / 2
  const range = Math.min(w, h) / 2

  ctx.globalAlpha = Math.max(0.05, Math.min(1, intensity))
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()

  for (let i = 0; i < len; i++) {
    const x = cx + (dataX[i] + offsetX) * range * scaleX
    const y = cy - (dataY[i] + offsetY) * range * scaleY

    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }

  ctx.stroke()
  ctx.restore()
}
