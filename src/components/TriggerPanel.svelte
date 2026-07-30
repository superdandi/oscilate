<script>
  import Tooltip from './Tooltip.svelte'
  import { trigger } from '../stores/controls.js'

  function setSource(src) {
    trigger.update(v => ({ ...v, source: src }))
  }

  function setSlope(slope) {
    trigger.update(v => ({ ...v, slope }))
  }

  function setMode(m) {
    trigger.update(v => ({ ...v, mode: m }))
  }

  function setLevel(val) {
    trigger.update(v => ({ ...v, level: +val }))
  }

  function setHoldoff(val) {
    trigger.update(v => ({ ...v, holdoff: +val }))
  }
</script>

<div class="panel">
  <div class="panel-title">TRIGGER</div>

  <div class="ctrl-row">
    <span class="label">Source</span>
    <Tooltip text="Fuente del disparo. CH1: canal 1. CH2: canal 2. LINE: frecuencia de red eléctrica (50/60Hz).">
      <div class="btn-group">
        {#each ['ch1', 'ch2', 'line'] as src}
          <button
            class="btn-sm"
            class:active={$trigger.source === src}
            on:click={() => setSource(src)}
          >
            {src.toUpperCase()}
          </button>
        {/each}
      </div>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Level</span>
    <Tooltip text="Nivel de voltaje para el disparo. La señal debe cruzar este nivel para disparar la base de tiempo.">
      <div class="level-group">
        <input
          type="range"
          min="-1" max="1" step="0.01"
          value={$trigger.level}
          on:input={e => setLevel(e.target.value)}
          class="slider"
        />
        <span class="value">{$trigger.level.toFixed(2)}</span>
      </div>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Slope</span>
    <Tooltip text="Pendiente de disparo. Rising (↗): dispara en flanco ascendente. Falling (↘): dispara en flanco descendente.">
      <div class="btn-group">
        <button
          class="btn-sm"
          class:active={$trigger.slope === 'rising'}
          on:click={() => setSlope('rising')}
        >
          ↗
        </button>
        <button
          class="btn-sm"
          class:active={$trigger.slope === 'falling'}
          on:click={() => setSlope('falling')}
        >
          ↘
        </button>
      </div>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Mode</span>
    <Tooltip text="Modo de disparo. Auto: barre continuamente aunque no haya trigger (señal libre). Normal: solo barre cuando hay trigger. SGL (Single): captura un solo evento y se detiene.">
      <div class="btn-group">
        {#each ['auto', 'normal', 'single'] as m}
          <button
            class="btn-sm"
            class:active={$trigger.mode === m}
            on:click={() => setMode(m)}
          >
            {m === 'single' ? 'SGL' : m.toUpperCase()}
          </button>
        {/each}
      </div>
    </Tooltip>
  </div>

  <div class="ctrl-row">
    <span class="label">Holdoff</span>
    <Tooltip text="Tiempo de espera entre disparos. Útil para estabilizar formas de onda complejas con múltiples cruces por nivel.">
      <input
        type="range"
        min="0" max="1" step="0.01"
        value={$trigger.holdoff}
        on:input={e => setHoldoff(e.target.value)}
        class="slider"
      />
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
  .btn-group {
    display: flex;
    gap: 2px;
  }
  .btn-sm {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 2px 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    border-radius: 2px;
  }
  .btn-sm:hover { background: #2a2a2a; }
  .btn-sm.active { background: #2a1a1a; color: #ff8844; border-color: #ff8844; }
  .level-group {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .value {
    color: #ff8844;
    font-size: 11px;
    min-width: 36px;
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
    background: #ff8844;
    cursor: pointer;
  }
</style>
