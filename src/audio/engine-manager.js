import { AudioEngine } from './AudioEngine.js'
import { audioState } from '../stores/audio.js'

let engine = null
let isInit = false

export async function initEngine() {
  if (!engine) {
    engine = new AudioEngine()
  }
  if (!isInit) {
    try {
      await engine.init()
      isInit = true
    } catch (err) {
      audioState.set('error')
      throw err
    }
  }
  return engine
}

export function getEngine() {
  return engine
}

export async function setSource(type, deviceId) {
  const eng = await initEngine()
  await eng.setSource(type, deviceId)
  return eng
}

export function stopEngine() {
  if (engine) {
    engine.stop()
  }
}

export function destroyEngine() {
  if (engine) {
    engine.destroy()
    engine = null
    isInit = false
  }
}
