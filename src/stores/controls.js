import { writable } from 'svelte/store'

export const voltsPerDiv = writable({ ch1: 0.5, ch2: 0.5 })
export const timePerDiv = writable(0.001)
export const position = writable({ ch1: 0, ch2: 0 })
export const hPosition = writable(0)

export const channelEnabled = writable({ ch1: true, ch2: false })

export const coupling = writable({ ch1: 'DC', ch2: 'DC' })

export const invert = writable({ ch1: false, ch2: false })

export const trigger = writable({
  source: 'ch1',
  level: 0,
  slope: 'rising',
  mode: 'auto',
  holdoff: 0
})

export const display = writable({
  intensity: 1,
  persistence: 'off'
})

export const mode = writable('mono')

export const acquisitionMode = writable('sample')

export const xyscale = writable(1)

export const hZoom = writable(1)
