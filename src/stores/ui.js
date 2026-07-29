import { writable } from 'svelte/store'

export const layoutMode = writable('lab') // 'lab' | 'fullscreen'

export const availableSources = writable([])

export const activeSourceId = writable('')

export const activeView = writable('waveform')

export const showGrid = writable(true)

export const showMeasurements = writable(true)
