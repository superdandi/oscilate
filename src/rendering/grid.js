export const DIVS_X = 10
export const DIVS_Y = 8

export function drawGrid(ctx, width, height) {
  const dpr = window.devicePixelRatio || 1
  ctx.save()
  ctx.scale(1 / dpr, 1 / dpr)
  ctx.beginPath()

  const w = width * dpr
  const h = height * dpr
  const divW = w / DIVS_X
  const divH = h / DIVS_Y

  ctx.strokeStyle = 'rgba(0, 180, 255, 0.12)'
  ctx.lineWidth = 1

  for (let x = 0; x <= DIVS_X; x++) {
    ctx.moveTo(x * divW, 0)
    ctx.lineTo(x * divW, h)
  }
  for (let y = 0; y <= DIVS_Y; y++) {
    ctx.moveTo(0, y * divH)
    ctx.lineTo(w, y * divH)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(0, 180, 255, 0.07)'
  ctx.lineWidth = 0.5
  const subDivW = divW / 5
  const subDivH = divH / 5
  for (let x = 1; x < DIVS_X; x++) {
    for (let s = 1; s < 5; s++) {
      ctx.moveTo(x * divW + s * subDivW, 0)
      ctx.lineTo(x * divW + s * subDivW, h)
    }
  }
  for (let y = 1; y < DIVS_Y; y++) {
    for (let s = 1; s < 5; s++) {
      ctx.moveTo(0, y * divH + s * subDivH)
      ctx.lineTo(w, y * divH + s * subDivH)
    }
  }
  ctx.stroke()

  ctx.restore()
}
