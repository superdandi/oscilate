export function computeMeasurements(data, sampleRate, voltsPerDiv) {
  if (!data || data.length === 0) return null

  let min = Infinity
  let max = -Infinity
  let sum = 0

  for (let i = 0; i < data.length; i++) {
    const v = data[i]
    if (v < min) min = v
    if (v > max) max = v
    sum += v
  }

  const Vpp = (max - min) * voltsPerDiv * 4
  const Vavg = (sum / data.length) * voltsPerDiv * 4

  const crossings = []
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1] < 0 && data[i] >= 0) {
      const t = data[i - 1] / (data[i - 1] - data[i])
      crossings.push(i - 1 + t)
    }
  }

  let freq = 0
  let period = 0
  if (crossings.length >= 2) {
    const delta = crossings[crossings.length - 1] - crossings[0]
    const avgPeriod = (delta / (crossings.length - 1)) / sampleRate
    period = avgPeriod
    freq = 1 / avgPeriod
  }

  let rms = 0
  for (let i = 0; i < data.length; i++) {
    rms += data[i] * data[i]
  }
  rms = Math.sqrt(rms / data.length) * voltsPerDiv * 4

  return {
    Vpp,
    Vmax: max * voltsPerDiv * 4,
    Vmin: min * voltsPerDiv * 4,
    Vavg,
    Vrms: rms,
    freq,
    period
  }
}
