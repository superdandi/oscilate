<script>
  import { trigger, mode } from '../stores/controls.js'

  function setSource(src) {
    trigger.update(v => { v.source = src; return v })
  }

  function setSlope(slope) {
    trigger.update(v => { v.slope = slope; return v })
  }

  function setMode(m) {
    trigger.update(v => { v.mode = m; return v })
  }

  function setHoldoff(v) {
    trigger.update(t => { t.holdoff = +v; return t })
  }
</script>

<div class="panel">
  <div class="panel-title">TRIGGER</div>

  <div class="ctrl-row">
    <span class="label">Source</span>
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
  </div>

  <div class="ctrl-row">
    <span class="label">Level</span>
    <div class="level-group">
      <input
        type="range"
        min="-1" max="1" step="0.01"
        value={$trigger.level}
        on:input={e => trigger.update(v => { v.level = +e.target.value; return v })}
        class="slider"
      />
      <span class="value">{$trigger.level.toFixed(2)}</span>
    </div>
  </div>

  <div class="ctrl-row">
    <span class="label">Slope</span>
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
  </div>

  <div class="ctrl-row">
    <span class="label">Mode</span>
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
  </div>

  <div class="ctrl-row">
    <span class="label">Holdoff</span>
    <input
      type="range"
      min="0" max="1" step="0.01"
      value={$trigger.holdoff}
      on:input={e => setHoldoff(e.target.value)}
      class="slider"
    />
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
