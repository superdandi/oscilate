<script>
  import Tooltip from './Tooltip.svelte'
  import { acquisitionMode } from '../stores/controls.js'
  import { isRunning } from '../stores/audio.js'
  import { setSource, stopEngine } from '../audio/engine-manager.js'

  function setAcqMode(v) {
    acquisitionMode.set(v)
  }

  async function toggleRunning() {
    if ($isRunning) {
      stopEngine()
    } else {
      try {
        await setSource('mic')
      } catch (err) {
        console.error(err)
      }
    }
  }
</script>

<div class="panel">
  <div class="panel-title">ADQUISICIÓN</div>

  <div class="ctrl-row">
    <div class="btn-group-wide">
      <Tooltip text="Inicia o detiene la adquisición. RUN: captura continua de la señal. STOP: congela la forma de onda actual.">
        <button class="btn-run" class:running={$isRunning} on:click={toggleRunning}>
          {$isRunning ? '■ STOP' : '▶ RUN'}
        </button>
      </Tooltip>
      <Tooltip text="Single Sequence: prepara el osciloscopio para capturar un solo evento de disparo y luego se detiene automáticamente.">
        <button class="btn-sseq" disabled>
          S-SEQ
        </button>
      </Tooltip>
    </div>
  </div>

  <div class="ctrl-row">
    <span class="label">Mode</span>
    <Tooltip text="Modo de adquisición. SMP (Sample): modo normal, un punto por intervalo. AVG (Average): promedia múltiples adquisiciones para reducir ruido. PEAK: detecta valores máximos/mínimos, captura glitches.">
      <div class="btn-group">
        {#each ['sample', 'average', 'peak'] as m}
          <button
            class="btn-sm"
            class:active={$acquisitionMode === m}
            on:click={() => setAcqMode(m)}
          >
            {m === 'sample' ? 'SMP' : m === 'average' ? 'AVG' : 'PEAK'}
          </button>
        {/each}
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
    min-width: 40px;
  }
  .btn-group, .btn-group-wide {
    display: flex;
    gap: 2px;
  }
  .btn-group-wide > :global(.tooltip-wrapper) {
    flex: 1;
  }
  .btn-run {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 4px 16px;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    border-radius: 3px;
    flex: 1;
    font-weight: bold;
  }
  .btn-run:hover { background: #2a2a2a; }
  .btn-run.running { background: #3a1a1a; color: #ff4444; border-color: #ff4444; }
  .btn-sseq {
    background: #1a1a1a;
    color: #ff8844;
    border: 1px solid #553322;
    padding: 4px 12px;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    border-radius: 3px;
    font-weight: bold;
  }
  .btn-sseq:hover { background: #2a2a2a; }
  .btn-sseq:disabled { opacity: 0.4; cursor: not-allowed; }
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
  .btn-sm.active { background: #1a2a3a; color: #0cf; border-color: #0cf; }
</style>
