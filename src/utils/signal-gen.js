export function generateSine(freq, sampleRate, duration) {
  const len = Math.floor(sampleRate * duration)
  const data = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    data[i] = Math.sin(2 * Math.PI * freq * i / sampleRate)
  }
  return data
}

export function generateSquare(freq, sampleRate, duration) {
  const len = Math.floor(sampleRate * duration)
  const data = new Float32Array(len)
  const halfPeriod = sampleRate / (2 * freq)
  for (let i = 0; i < len; i++) {
    data[i] = Math.sin(2 * Math.PI * freq * i / sampleRate) >= 0 ? 1 : -1
  }
  return data
}

export function generateTriangle(freq, sampleRate, duration) {
  const len = Math.floor(sampleRate * duration)
  const data = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    data[i] = 2 * Math.abs(2 * (i * freq / sampleRate - Math.floor(i * freq / sampleRate + 0.5))) - 1
  }
  return data
}

export function generateSawtooth(freq, sampleRate, duration) {
  const len = Math.floor(sampleRate * duration)
  const data = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    data[i] = 2 * (i * freq / sampleRate - Math.floor(i * freq / sampleRate + 0.5))
  }
  return data
}

export function generateNoise(duration, sampleRate) {
  const len = Math.floor(sampleRate * duration)
  const data = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return data
}
