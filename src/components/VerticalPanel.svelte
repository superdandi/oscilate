<script>
  import Tooltip from './Tooltip.svelte'
  import { voltsPerDiv, position, channelEnabled, coupling, invert } from '../stores/controls.js'

  const V_DIV_STEPS = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10]
  const COUPLING_OPTS = ['AC', 'DC', 'GND']

  function stepUp(store, key) {
    store.update(v => {
      const arr = V_DIV_STEPS
      const cur = v[key]
      const idx = arr.indexOf(cur)
      if (idx < arr.length - 1) return { ...v, [key]: arr[idx + 1] }
      return { ...v }
    })
  }

  function stepDown(store, key) {
    store.update(v => {
      const arr = V_DIV_STEPS
      const cur = v[key]
      const idx = arr.indexOf(cur)
      if (idx > 0) return { ...v, [key]: arr[idx - 1] }
      return { ...v }
    })
  }

  function cycleCoupling(key) {
    coupling.update(v => {
      const cur = v[key]
      const idx = COUPLING_OPTS.indexOf(cur)
      return { ...v, [key]: COUPLING_OPTS[(idx + 1) % COUPLING_OPTS.length] }
    })
  }

  function toggleInvert(key) {
    invert.update(v => ({ ...v, [key]: !v[key] }))
  }

  function toggleChannel(key) {
    channelEnabled.update(v => ({ ...v, [key]: !v[key] }))
  }

  function setPosition(key, val) {
    position.update(v => ({ ...v, [key]: val }))
  }
</script>

<div class="panel">
  <div class="panel-title">VERTICAL</div>

  {#each ['ch1', 'ch2'] as chKey}
    <div class="channel-block">
      <div class="ch-header">
        <Tooltip text="Habilitar o deshabilitar la visualización de este canal.">
          <button
            class="ch-btn"
            class:enabled={$channelEnabled[chKey]}
            style:color={chKey === 'ch1' ? '#00ff88' : '#ff8800'}
            on:click={() => toggleChannel(chKey)}
          >
            {chKey.toUpperCase()}
          </button>
        </Tooltip>
      </div>

      <div class="ch-control">
        <span class="label">V/Div</span>
        <Tooltip text="Volts por división vertical. Controla la escala de amplitud. Pasos: 2mV a 10V por división.">
          <div class="step-group">
            <button class="step-btn" on:click={() => stepDown(voltsPerDiv, chKey)}>−</button>
            <span class="value">{$voltsPerDiv[chKey] >= 1 ? `${$voltsPerDiv[chKey]}V` : `${$voltsPerDiv[chKey]*1000}mV`}</span>
            <button class="step-btn" on:click={() => stepUp(voltsPerDiv, chKey)}>+</button>
          </div>
        </Tooltip>
      </div>

      <div class="ch-control">
        <span class="label">Pos</span>
        <Tooltip text="Desplazamiento vertical del canal. Ajusta la posición de la línea de base en la pantalla.">
          <input
            type="range"
            min="-1" max="1" step="0.01"
            value={$position[chKey]}
            on:input={e => setPosition(chKey, +e.target.value)}
            class="slider"
          />
        </Tooltip>
      </div>

      <div class="ch-control row">
        <Tooltip text="Acoplamiento de entrada. AC: bloquea componente DC. DC: pasa la señal completa. GND: conecta a tierra como referencia.">
          <button
            class="btn-cpl"
            on:click={() => cycleCoupling(chKey)}
          >
            {$coupling[chKey]}
          </button>
        </Tooltip>
        <Tooltip text="Invertir polaridad de la señal. Voltea la forma de onda 180°.">
          <button
            class="btn-opt"
            class:active={$invert[chKey]}
            on:click={() => toggleInvert(chKey)}
          >
            INV
          </button>
        </Tooltip>
      </div>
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
  .channel-block {
    padding: 4px 0;
    border-bottom: 1px solid #1a1a1a;
    margin-bottom: 4px;
  }
  .channel-block:last-of-type {
    border-bottom: none;
    margin-bottom: 0;
  }
  .ch-header {
    margin-bottom: 4px;
  }
  .ch-btn {
    background: none;
    color: #666;
    border: 1px solid #333;
    padding: 2px 10px;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    border-radius: 3px;
    font-weight: bold;
  }
  .ch-btn.enabled {
    border-color: currentColor;
    background: rgba(0,255,136,0.05);
  }
  .ch-control {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 3px 0;
  }
  .ch-control.row {
    gap: 6px;
  }
  .label {
    color: #888;
    font-size: 11px;
    min-width: 32px;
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
    min-width: 50px;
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
  .btn-cpl, .btn-opt {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 2px 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    border-radius: 2px;
    flex: 1;
  }
  .btn-cpl:hover, .btn-opt:hover { background: #2a2a2a; }
  .btn-opt.active { background: #3a1a1a; color: #ff6644; border-color: #ff6644; }
</style>
