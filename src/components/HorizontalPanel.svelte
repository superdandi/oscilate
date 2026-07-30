<script>
  import Tooltip from './Tooltip.svelte'
  import { timePerDiv, hPosition, hZoom, mode } from '../stores/controls.js'

  const T_DIV_STEPS = [
    1e-6, 2e-6, 5e-6,
    1e-5, 2e-5, 5e-5,
    1e-4, 2e-4, 5e-4,
    1e-3, 2e-3, 5e-3,
    1e-2, 2e-2, 5e-2,
    1e-1, 2e-1, 5e-1,
    1, 2, 5
  ]

  function stepUp() {
    timePerDiv.update(v => {
      const idx = T_DIV_STEPS.indexOf(v)
      if (idx < T_DIV_STEPS.length - 1) return T_DIV_STEPS[idx + 1]
      return v
    })
  }

  function stepDown() {
    timePerDiv.update(v => {
      const idx = T_DIV_STEPS.indexOf(v)
      if (idx > 0) return T_DIV_STEPS[idx - 1]
      return v
    })
  }

  function formatTime(t) {
    if (t >= 1) return `${t}s`
    if (t >= 0.001) return `${(t * 1000).toFixed(0)}ms`
    return `${(t * 1e6).toFixed(0)}µs`
  }

  function toggleXY() {
    mode.update(v => v === 'xy' ? 'mono' : 'xy')
  }

  function setHPosition(val) {
    hPosition.set(+val)
  }
</script>

<div class="panel">
  <div class="panel-title">HORIZONTAL</div>

  <div class="ctrl-row">
    <span class="label">Time/Div</span>
    <Tooltip text="Tiempo por división horizontal. Controla la velocidad de barrido. Pasos: 1µs a 5s por división.">
      <div class="step-group">
        <button class="step-btn" on:click={stepDown}>−</button>
        <span class="value">{formatTime($timePerDiv)}</span>
        <button class="step-btn" on:click={stepUp}>+</button>
      </div>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Pos H</span>
    <Tooltip text="Desplazamiento horizontal. Mueve la forma de onda hacia la izquierda o derecha en la pantalla.">
      <input
        type="range"
        min="-1" max="1" step="0.01"
        value={$hPosition}
        on:input={e => setHPosition(e.target.value)}
        class="slider"
      />
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">XY</span>
    <Tooltip text="Modo XY (Lissajous). Canal 1 en eje X, Canal 2 en eje Y. Útil para medir fase y frecuencia relativa.">
      <button class="btn-xy" class:active={$mode === 'xy'} on:click={toggleXY}>
        {$mode === 'xy' ? 'ON' : 'OFF'}
      </button>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Zoom H</span>
    <Tooltip text="Zoom horizontal. Expande la señal para ver detalles finos. Rango: 1x a 50x.">
      <div class="step-group">
        <button class="step-btn" on:click={() => hZoom.update(v => Math.max(1, v / 2))}>−</button>
        <span class="value">{$hZoom}x</span>
        <button class="step-btn" on:click={() => hZoom.update(v => Math.min(50, v * 2))}>+</button>
      </div>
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
    min-width: 52px;
  }
  .step-group {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .step-btn {
    background: #1a1a1a;
    color: #888;
    border: 1px solid #333;
    width: 20px;
    height: 20px;
    cursor: pointer;
    font-size: 12px;
    border-radius: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .step-btn:hover { background: #2a2a2a; }
  .value {
    color: #0cf;
    font-size: 12px;
    min-width: 55px;
    text-align: center;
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
  .btn-xy {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 2px 12px;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    border-radius: 2px;
  }
  .btn-xy.active { background: #1a3a2a; color: #00ff88; border-color: #00ff88; }
</style>
