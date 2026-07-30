<script>
  import { onMount, onDestroy } from 'svelte'
  import { drawGrid } from '../rendering/grid.js'
  import { drawWaveform } from '../rendering/waveform.js'
  import { drawLissajous } from '../rendering/lissajous.js'
  import { drawCRTEffect } from '../rendering/crt-effect.js'
  import { computeMeasurements } from '../rendering/measurements.js'
  import { findTriggerPoint } from '../utils/trigger.js'
  import { timeDomainData, sampleRate, isRunning } from '../stores/audio.js'
  import {
    voltsPerDiv, timePerDiv, position, hPosition,
    channelEnabled, invert, trigger, mode,
    display, hZoom
  } from '../stores/controls.js'
  import { showGrid, showMeasurements } from '../stores/ui.js'

  let canvas
  let ctx
  let rafId
  let container

  let _timeDomainData
  let _sampleRate
  let _voltsPerDiv
  let _timePerDiv
  let _position
  let _hPosition
  let _channelEnabled
  let _invert
  let _trigger
  let _mode
  let _display
  let _hZoom
  let _showGrid
  let _showMeasurements

  let measurements = { ch1: null, ch2: null }

  const unsubscribe = [
    timeDomainData.subscribe(v => _timeDomainData = v),
    sampleRate.subscribe(v => _sampleRate = v),
    voltsPerDiv.subscribe(v => _voltsPerDiv = v),
    timePerDiv.subscribe(v => _timePerDiv = v),
    position.subscribe(v => _position = v),
    hPosition.subscribe(v => _hPosition = v),
    channelEnabled.subscribe(v => _channelEnabled = v),
    invert.subscribe(v => _invert = v),
    trigger.subscribe(v => _trigger = v),
    mode.subscribe(v => _mode = v),
    display.subscribe(v => _display = v),
    hZoom.subscribe(v => _hZoom = v),
    showGrid.subscribe(v => _showGrid = v),
    showMeasurements.subscribe(v => _showMeasurements = v)
  ]

  function resizeCanvas() {
    if (!canvas || !container) return
    const rect = container.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    canvas.style.width = rect.width + 'px'
    canvas.style.height = rect.height + 'px'
  }

  function draw() {
    rafId = requestAnimationFrame(draw)
    if (!ctx || !canvas) return

    const dpr = window.devicePixelRatio || 1
    const w = canvas.width
    const h = canvas.height

    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.clearRect(0, 0, w / dpr, h / dpr)

    ctx.fillStyle = '#0a0f0d'
    ctx.fillRect(0, 0, w / dpr, h / dpr)

    if (_showGrid) {
      drawGrid(ctx, w / dpr, h / dpr)
    }

    const rawCh1 = _timeDomainData?.ch1
    const rawCh2 = _timeDomainData?.ch2
    const ch1Data = rawCh1 ? zoomSlice(rawCh1, _hZoom) : rawCh1
    const ch2Data = rawCh2 ? zoomSlice(rawCh2, _hZoom) : rawCh2
    const trig = _trigger
    const mode = _mode
    const w2 = w / dpr
    const h2 = h / dpr
    const ch1Scale = 1 / (_voltsPerDiv.ch1 * 4)
    const ch2Scale = 1 / (_voltsPerDiv.ch2 * 4)
    const ch1Inv = _invert.ch1 ? -ch1Scale : ch1Scale
    const ch2Inv = _invert.ch2 ? -ch2Scale : ch2Scale

    if (mode === 'mono') {
      const data = ch1Data
      if (data && data.length > 0) {
        drawWaveform(ctx, w2, h2, data, {
          color: '#00ff88',
          intensity: _display.intensity,
          offset: _position.ch1,
          scale: ch1Inv,
          triggerLevel: trig.source === 'ch1' ? trig.level : null
        })
      }
    } else if (mode === 'stereo') {
      if (_channelEnabled.ch1 && ch1Data && ch1Data.length > 0) {
        drawWaveform(ctx, w2, h2, ch1Data, {
          color: '#00ff88',
          intensity: _display.intensity,
          offset: _position.ch1,
          scale: ch1Inv,
          triggerLevel: trig.source === 'ch1' ? trig.level : null
        })
      }
      if (_channelEnabled.ch2 && ch2Data && ch2Data.length > 0) {
        drawWaveform(ctx, w2, h2, ch2Data, {
          color: '#ff8800',
          intensity: _display.intensity * 0.8,
          offset: _position.ch2,
          scale: ch2Inv,
          triggerLevel: trig.source === 'ch2' ? trig.level : null
        })
      }
    } else if (mode === 'add') {
      if (ch1Data && ch2Data && ch1Data.length > 0 && ch2Data.length > 0) {
        const len = Math.min(ch1Data.length, ch2Data.length)
        const sum = new Float32Array(len)
        for (let i = 0; i < len; i++) sum[i] = (ch1Data[i] + ch2Data[i]) / 2
        drawWaveform(ctx, w2, h2, sum, {
          color: '#ff00ff',
          intensity: _display.intensity,
          offset: (_position.ch1 + _position.ch2) / 2,
          scale: (ch1Inv + ch2Inv) / 2,
          triggerLevel: trig.level
        })
      }
    } else if (mode === 'sub') {
      if (ch1Data && ch2Data && ch1Data.length > 0 && ch2Data.length > 0) {
        const len = Math.min(ch1Data.length, ch2Data.length)
        const diff = new Float32Array(len)
        for (let i = 0; i < len; i++) diff[i] = (ch1Data[i] - ch2Data[i]) / 2
        drawWaveform(ctx, w2, h2, diff, {
          color: '#ffff00',
          intensity: _display.intensity,
          offset: (_position.ch1 - _position.ch2) / 2,
          scale: (ch1Inv + ch2Inv) / 2,
          triggerLevel: trig.level
        })
      }
    } else if (mode === 'xy') {
      if (ch1Data && ch2Data && ch1Data.length > 0 && ch2Data.length > 0) {
        const len = Math.min(ch1Data.length, ch2Data.length)
        const xData = ch1Data.subarray(0, len)
        const yData = ch2Data.subarray(0, len)
        drawLissajous(ctx, w2, h2, xData, yData, {
          color: '#00ff88',
          intensity: _display.intensity * 1.2,
          scaleX: ch1Inv * 2,
          scaleY: ch2Inv * 2,
          offsetX: _position.ch1,
          offsetY: -_position.ch2
        })
      }
    }

    if (_showMeasurements) {
      if (ch1Data) measurements.ch1 = computeMeasurements(ch1Data, _sampleRate, _voltsPerDiv.ch1)
      if (ch2Data) measurements.ch2 = computeMeasurements(ch2Data, _sampleRate, _voltsPerDiv.ch2)

      drawMeasurements(ctx, w2, h2, measurements)
    }

    drawCRTEffect(ctx, w / dpr, h / dpr)

    drawInfo(ctx, w / dpr, h / dpr, _voltsPerDiv, _timePerDiv, _mode, _trigger)

    ctx.restore()
  }

  function drawMeasurements(ctx, width, height, m) {
    ctx.save()
    ctx.font = '11px Consolas, monospace'
    ctx.textBaseline = 'top'

    let y = 6
    const x = 8
    const lineH = 14

    if (m.ch1) {
      ctx.fillStyle = 'rgba(0, 255, 136, 0.7)'
      ctx.fillText(`CH1 Vpp:${m.ch1.Vpp.toFixed(3)}V  Fr:${formatFreq(m.ch1.freq)}  Pr:${formatTime(m.ch1.period)}`, x, y)
      y += lineH
    }
    if (m.ch2) {
      ctx.fillStyle = 'rgba(255, 136, 0, 0.7)'
      ctx.fillText(`CH2 Vpp:${m.ch2.Vpp.toFixed(3)}V  Fr:${formatFreq(m.ch2.freq)}  Pr:${formatTime(m.ch2.period)}`, x, y)
      y += lineH
    }

    ctx.restore()
  }

  function drawInfo(ctx, width, height, vpd, tpd, mode, trig) {
    ctx.save()
    ctx.font = '11px Consolas, monospace'
    ctx.textBaseline = 'bottom'

    const y = height - 6
    ctx.fillStyle = 'rgba(0, 180, 255, 0.5)'

    let left = `CH1: ${formatVolts(vpd.ch1)}/div`
    if (mode === 'stereo' || mode === 'add' || mode === 'sub') {
      left += `  CH2: ${formatVolts(vpd.ch2)}/div`
    }

    ctx.textAlign = 'left'
    ctx.fillText(left, 8, y)

    const center = `${formatTime(tpd)}/div  ${mode.toUpperCase()}`
    ctx.textAlign = 'center'
    ctx.fillText(center, width / 2, y)

    const right = `T: ${trig.source.toUpperCase()} ${trig.mode.toUpperCase()} ${trig.slope === 'rising' ? '↗' : '↘'}`
    ctx.textAlign = 'right'
    ctx.fillText(right, width - 8, y)

    ctx.restore()
  }

  function zoomSlice(data, zoom) {
    if (zoom <= 1 || !data || data.length === 0) return data
    const len = Math.floor(data.length / zoom)
    const start = Math.floor((data.length - len) / 2)
    return data.subarray(start, start + len)
  }

  function formatVolts(v) {
    if (v >= 1) return `${v.toFixed(1)}V`
    if (v >= 0.001) return `${(v * 1000).toFixed(0)}mV`
    return `${(v * 1e6).toFixed(0)}µV`
  }

  function formatTime(t) {
    if (t >= 1) return `${t.toFixed(1)}s`
    if (t >= 0.001) return `${(t * 1000).toFixed(2)}ms`
    return `${(t * 1e6).toFixed(0)}µs`
  }

  function formatFreq(f) {
    if (f >= 1000000) return `${(f / 1e6).toFixed(2)}MHz`
    if (f >= 1000) return `${(f / 1e3).toFixed(2)}kHz`
    if (f > 0) return `${f.toFixed(1)}Hz`
    return '--'
  }

  onMount(() => {
    ctx = canvas.getContext('2d')
    resizeCanvas()

    const ro = new ResizeObserver(() => resizeCanvas())
    ro.observe(container)

    draw()

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      unsubscribe.forEach(fn => fn())
    }
  })
</script>

<div bind:this={container} class="crt-container">
  <canvas bind:this={canvas} class="crt-canvas"></canvas>
  <div class="crt-overlay"></div>
</div>

<style>
  .crt-container {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
    background: #0a0f0d;
    border: 2px solid #1a2a22;
    border-radius: 4px;
  }
  .crt-canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .crt-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    pointer-events: none;
    background:
      repeating-linear-gradient(
        0deg,
        transparent,
        transparent 2px,
        rgba(0, 0, 0, 0.03) 2px,
        rgba(0, 0, 0, 0.03) 4px
      );
  }
</style>
