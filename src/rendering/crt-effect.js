export function drawCRTEffect(ctx, width, height, intensity = 0.03) {
  const dpr = window.devicePixelRatio || 1
  ctx.save()
  ctx.scale(1 / dpr, 1 / dpr)

  const w = width * dpr
  const h = height * dpr

  const imageData = ctx.getImageData(0, 0, w, h)
  const data = imageData.data

  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4
      data[idx] = data[idx] * 0.7
      data[idx + 1] = data[idx + 1] * 0.7
      data[idx + 2] = data[idx + 2] * 0.7
    }
  }

  ctx.putImageData(imageData, 0, 0)

  const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.7)
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.3)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.restore()
}
