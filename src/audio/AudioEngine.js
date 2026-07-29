import { getMicStream, getSystemAudioStream } from './sources.js'
import {
  audioContext, audioState,
  timeDomainData, freqData,
  sampleRate, channelCount, sourceLabel, isRunning
} from '../stores/audio.js'
import {
  channelEnabled
} from '../stores/controls.js'

export class AudioEngine {
  constructor() {
    this.ctx = null
    this.currentStream = null
    this.sourceNode = null
    this.splitter = null
    this.analysers = { ch1: null, ch2: null }
    this.dataBuffers = {
      ch1: { time: null, freq: null },
      ch2: { time: null, freq: null }
    }
    this.rafId = null
    this.isDestroyed = false
  }

  async init() {
    if (this.ctx && this.ctx.state !== 'closed') return

    this.ctx = new AudioContext()

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }

    audioContext.set(this.ctx)
    sampleRate.set(this.ctx.sampleRate)
    audioState.set('running')
  }

  async setSource(type, deviceId) {
    this.stopStream()

    try {
      let stream
      if (type === 'mic') {
        stream = await getMicStream(deviceId)
        sourceLabel.set(deviceId ? `Mic: ${deviceId.slice(0, 16)}...` : 'Micrófono predeterminado')
      } else if (type === 'system') {
        stream = await getSystemAudioStream()
        sourceLabel.set('Audio del sistema')
      } else {
        throw new Error(`Tipo de fuente desconocido: ${type}`)
      }

      this.connectStream(stream)
    } catch (err) {
      audioState.set('error')
      throw err
    }
  }

  connectStream(stream) {
    this.currentStream = stream

    this.sourceNode = this.ctx.createMediaStreamSource(stream)

    const track = stream.getAudioTracks()[0]
    const settings = track.getSettings()
    const chCount = settings.channelCount || 1
    channelCount.set(chCount)

    this.splitter = this.ctx.createChannelSplitter(Math.max(chCount, 2))
    this.sourceNode.connect(this.splitter)

    const timeSize = 1024
    const freqSize = 512

    this.analysers.ch1 = this.ctx.createAnalyser()
    this.analysers.ch1.fftSize = timeSize * 2
    this.analysers.ch1.smoothingTimeConstant = 0
    this.splitter.connect(this.analysers.ch1, 0, 0)

    this.dataBuffers.ch1.time = new Float32Array(this.analysers.ch1.frequencyBinCount)
    this.dataBuffers.ch1.freq = new Uint8Array(this.analysers.ch1.frequencyBinCount)

    if (chCount >= 2) {
      this.analysers.ch2 = this.ctx.createAnalyser()
      this.analysers.ch2.fftSize = timeSize * 2
      this.analysers.ch2.smoothingTimeConstant = 0
      this.splitter.connect(this.analysers.ch2, 1, 0)

      this.dataBuffers.ch2.time = new Float32Array(this.analysers.ch2.frequencyBinCount)
      this.dataBuffers.ch2.freq = new Uint8Array(this.analysers.ch2.frequencyBinCount)
      channelEnabled.set({ ch1: true, ch2: true })
    } else {
      this.analysers.ch2 = null
      this.dataBuffers.ch2.time = new Float32Array(0)
      this.dataBuffers.ch2.freq = new Uint8Array(0)
      channelEnabled.set({ ch1: true, ch2: false })
    }

    isRunning.set(true)
    audioState.set('running')
    this.startLoop()
  }

  startLoop() {
    if (this.rafId) return

    const loop = () => {
      if (this.isDestroyed) return
      this.rafId = requestAnimationFrame(loop)
      this.readData()
    }
    this.rafId = requestAnimationFrame(loop)
  }

  readData() {
    const { ch1, ch2 } = this.analysers
    const buf = this.dataBuffers

    if (ch1 && buf.ch1.time) {
      ch1.getFloatTimeDomainData(buf.ch1.time)
      ch1.getByteFrequencyData(buf.ch1.freq)
    }

    if (ch2 && buf.ch2.time) {
      ch2.getFloatTimeDomainData(buf.ch2.time)
      ch2.getByteFrequencyData(buf.ch2.freq)
    }

    timeDomainData.set({
      ch1: buf.ch1.time,
      ch2: buf.ch2.time
    })
    freqData.set({
      ch1: buf.ch1.freq,
      ch2: buf.ch2.freq
    })
  }

  stopStream() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(t => t.stop())
      this.currentStream = null
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect()
      this.sourceNode = null
    }
    if (this.splitter) {
      this.splitter.disconnect()
      this.splitter = null
    }
    Object.values(this.analysers).forEach(a => {
      if (a) a.disconnect()
    })
    this.analysers = { ch1: null, ch2: null }
    isRunning.set(false)
  }

  stop() {
    this.stopStream()
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  destroy() {
    this.isDestroyed = true
    this.stop()
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close()
    }
    this.ctx = null
    audioContext.set(null)
    audioState.set('idle')
  }
}
