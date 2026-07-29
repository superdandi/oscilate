import { writable, derived } from 'svelte/store'

export const audioContext = writable(null)
export const audioState = writable('idle') // idle | running | error

export const timeDomainData = writable({
  ch1: new Float32Array(1024),
  ch2: new Float32Array(1024)
})

export const freqData = writable({
  ch1: new Uint8Array(512),
  ch2: new Uint8Array(512)
})

export const sampleRate = writable(48000)
export const channelCount = writable(1)
export const sourceLabel = writable('')

export const isRunning = writable(false)
