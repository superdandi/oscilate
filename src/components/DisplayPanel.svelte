<script>
  import Tooltip from './Tooltip.svelte'
  import { display } from '../stores/controls.js'

  function setIntensity(v) {
    display.update(d => { d.intensity = +v; return d })
  }

  function cyclePersistence() {
    display.update(d => {
      const opts = ['off', 'variable', 'infinite']
      const idx = opts.indexOf(d.persistence)
      d.persistence = opts[(idx + 1) % opts.length]
      return d
    })
  }
</script>

<div class="panel">
  <div class="panel-title">DISPLAY</div>

  <div class="ctrl-row">
    <span class="label">Intens</span>
    <Tooltip text="Intensidad del trazo (brillo de la forma de onda en pantalla). Ajusta el nivel de luminosidad.">
      <input
        type="range"
        min="0.05" max="1" step="0.01"
        value={$display.intensity}
        on:input={e => setIntensity(e.target.value)}
        class="slider"
      />
    </Tooltip>
    <span class="value">{$display.intensity.toFixed(2)}</span>
  </div>

  <div class="ctrl-row">
    <span class="label">Persist</span>
    <Tooltip text="Persistencia de la traza. OFF: sin persistencia (traza limpia). VAR: decaimiento variable. INF: acumulación infinita (efecto fosforoscopio).">
      <button class="btn-persist" on:click={cyclePersistence}>
        {$display.persistence === 'off' ? 'OFF' : $display.persistence === 'infinite' ? 'INF' : 'VAR'}
      </button>
    </Tooltip>
  </div>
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
  .ctrl-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 4px 0;
  }
  .label {
    color: #888;
    font-size: 11px;
    min-width: 40px;
  }
  .value {
    color: #0cf;
    font-size: 10px;
    min-width: 30px;
    text-align: right;
  }
  input[type="range"].slider {
    width: 80px;
    height: 4px;
    -webkit-appearance: none;
    appearance: none;
    background: #333;
    border-radius: 2px;
    outline: none;
  }
  input[type="range"].slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #0cf;
    cursor: pointer;
  }
  .btn-persist {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 2px 12px;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    border-radius: 2px;
  }
  .btn-persist:hover { background: #2a2a2a; }
</style>
