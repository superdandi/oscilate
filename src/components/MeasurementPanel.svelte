<script>
  import { timeDomainData, sampleRate } from '../stores/audio.js'
  import { voltsPerDiv } from '../stores/controls.js'
  import { computeMeasurements } from '../rendering/measurements.js'

  const unsub = [
    timeDomainData.subscribe(() => {}),
    sampleRate.subscribe(() => {}),
    voltsPerDiv.subscribe(() => {})
  ]

  function meas(ch) {
    const td = $timeDomainData
    if (!td?.[ch]) return null
    return computeMeasurements(td[ch], $sampleRate, $voltsPerDiv[ch])
  }

  function formatVal(v, unit, decimals = 3) {
    if (v == null || isNaN(v) || v === 0) return '--'
    return `${v.toFixed(decimals)}${unit}`
  }

  function formatFreq(f) {
    if (!f || isNaN(f)) return '--'
    if (f >= 1e6) return `${(f / 1e6).toFixed(2)} MHz`
    if (f >= 1e3) return `${(f / 1e3).toFixed(2)} kHz`
    return `${f.toFixed(1)} Hz`
  }

  function formatTime(t) {
    if (!t || isNaN(t)) return '--'
    if (t >= 1) return `${t.toFixed(3)} s`
    if (t >= 1e-3) return `${(t * 1e3).toFixed(2)} ms`
    return `${(t * 1e6).toFixed(2)} µs`
  }
</script>

<div class="panel">
  <div class="panel-title">MEDICIÓN</div>

  {#each ['ch1', 'ch2'] as ch}
    {@const m = meas(ch)}
    <div class="ch-meas">
      <span class="ch-label" style:color={ch === 'ch1' ? '#00ff88' : '#ff8800'}>{ch.toUpperCase()}</span>
      <table class="meas-table">
        <tbody>
          <tr>
            <td class="meas-key">Vpp</td>
            <td class="meas-val">{formatVal(m?.Vpp, 'V')}</td>
            <td class="meas-key">Vrms</td>
            <td class="meas-val">{formatVal(m?.Vrms, 'V')}</td>
          </tr>
          <tr>
            <td class="meas-key">Freq</td>
            <td class="meas-val">{formatFreq(m?.freq)}</td>
            <td class="meas-key">Period</td>
            <td class="meas-val">{formatTime(m?.period)}</td>
          </tr>
          <tr>
            <td class="meas-key">Vmax</td>
            <td class="meas-val">{formatVal(m?.Vmax, 'V')}</td>
            <td class="meas-key">Vmin</td>
            <td class="meas-val">{formatVal(m?.Vmin, 'V')}</td>
          </tr>
        </tbody>
      </table>
    </div>
  {/each}
</div>

<style>
  .panel {
    padding: 8px;
    background: #111;
    border-bottom: 1px solid #222;
  }
  .panel-title {
    color: #666;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 6px;
  }
  .ch-meas {
    margin-bottom: 4px;
    padding: 4px;
    background: #0d0d0d;
    border-radius: 2px;
  }
  .ch-label {
    font-size: 10px;
    font-weight: bold;
    display: block;
    margin-bottom: 2px;
  }
  .meas-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10px;
  }
  .meas-table td {
    padding: 1px 2px;
  }
  .meas-key {
    color: #666;
    width: 28px;
  }
  .meas-val {
    color: #aaa;
    width: 55px;
    text-align: right;
  }
</style>
