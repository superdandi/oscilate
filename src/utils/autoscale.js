import { get } from 'svelte/store'
import { voltsPerDiv, timePerDiv, channelEnabled, hZoom } from '../stores/controls.js'
import { timeDomainData, sampleRate } from '../stores/audio.js'

const V_DIV_STEPS = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10]
const T_DIV_STEPS = [
  1e-6, 2e-6, 5e-6,
  1e-5, 2e-5, 5e-5,
  1e-4, 2e-4, 5e-4,
  1e-3, 2e-3, 5e-3,
  1e-2, 2e-2, 5e-2,
  1e-1, 2e-1, 5e-1,
  1, 2, 5
]

function nearestStep(value, steps) {
  if (value <= 0) return steps[Math.floor(steps.length / 2)]
  let best = steps[0]
  let bestDiff = Infinity
  for (const s of steps) {
    const diff = Math.abs(Math.log(s / value))
    if (diff < bestDiff) {
      bestDiff = diff
      best = s
    }
  }
  return best
}

function detectFrequency(data, sr) {
  const len = data.length
  if (len < 4) return null

  let crossings = []
  let prev = data[0]

  for (let i = 1; i < len; i++) {
    if ((prev < 0 && data[i] >= 0) || (prev > 0 && data[i] <= 0)) {
      if (Math.abs(data[i] - prev) > 0.01) {
        const frac = -prev / (data[i] - prev)
        crossings.push(i - 1 + frac)
      }
    }
    prev = data[i]
  }

  if (crossings.length < 5) return null

  let periods = []
  for (let i = 2; i < crossings.length; i += 2) {
    periods.push(crossings[i] - crossings[i - 2])
  }

  if (periods.length === 0) return null

  periods.sort((a, b) => a - b)
  const mid = Math.floor(periods.length / 2)
  const medianPeriod = periods.length % 2 === 0
    ? (periods[mid - 1] + periods[mid]) / 2
    : periods[mid]

  if (medianPeriod <= 0) return null
  return sr / medianPeriod
}

export function autoscale() {
  const chEnabled = get(channelEnabled)
  const data = get(timeDomainData)
  const sr = get(sampleRate)

  if (!data || sr <= 0) return

  const chKey = chEnabled.ch1 ? 'ch1' : (chEnabled.ch2 ? 'ch2' : null)
  if (!chKey) return

  const buf = data[chKey]
  if (!buf || buf.length === 0) return

  let peak = 0
  for (let i = 0; i < buf.length; i++) {
    const abs = Math.abs(buf[i])
    if (abs > peak) peak = abs
  }

  if (peak < 0.001) peak = 0.001

  const targetDivs = 3.5
  const idealVDiv = peak / targetDivs
  const vDiv = nearestStep(idealVDiv, V_DIV_STEPS)

  voltsPerDiv.update(v => ({ ...v, [chKey]: vDiv }))

  const freq = detectFrequency(buf, sr)
  if (freq && freq > 0) {
    const cycles = 4
    const divisions = 10
    const idealTDiv = (1 / freq) * cycles / divisions
    const tDiv = nearestStep(idealTDiv, T_DIV_STEPS)
    timePerDiv.set(tDiv)
  }

  hZoom.set(1)
}
