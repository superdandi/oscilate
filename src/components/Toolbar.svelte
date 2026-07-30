<script>
  import { onMount } from 'svelte'
  import { listAudioDevices } from '../audio/sources.js'
  import { setSource, stopEngine } from '../audio/engine-manager.js'
  import { audioState, isRunning } from '../stores/audio.js'
  import { mode } from '../stores/controls.js'
  import { layoutMode, availableSources } from '../stores/ui.js'
  import { autoscale } from '../utils/autoscale.js'
  import Tooltip from './Tooltip.svelte'

  let selectedSourceType = 'mic'
  let selectedDeviceId = 'default'
  let autoFlash = $state(false)

  async function refreshDevices() {
    const devices = await listAudioDevices()
    availableSources.set(devices)
    if (devices.length > 0 && !devices.find(d => d.deviceId === selectedDeviceId)) {
      selectedDeviceId = devices[0].deviceId
    }
  }

  async function toggleRunning() {
    if ($isRunning) {
      stopEngine()
    } else {
      try {
        await setSource(selectedSourceType, selectedDeviceId)
      } catch (err) {
        console.error('Error al iniciar:', err)
      }
    }
  }

  function toggleFullscreen() {
    layoutMode.update(v => v === 'lab' ? 'fullscreen' : 'lab')
  }

  function setMode(newMode) {
    mode.set(newMode)
  }

  function onDeviceChange() {
    refreshDevices()
  }

  onMount(() => {
    refreshDevices()
    navigator.mediaDevices?.addEventListener('devicechange', onDeviceChange)
    return () => {
      navigator.mediaDevices?.removeEventListener('devicechange', onDeviceChange)
    }
  })
</script>

<div class="toolbar">
  <div class="toolbar-group">
    <Tooltip text="Capturar audio desde el micrófono del sistema. Selecciona el dispositivo en el menú desplegable.">
      <button class="btn-source" class:active={selectedSourceType === 'mic'} on:click={() => selectedSourceType = 'mic'}>
        Mic
      </button>
    </Tooltip>
    <Tooltip text="Capturar audio del sistema desde una pestaña del navegador (Chrome/Safari). Debes compartir una pestaña con audio.">
      <button class="btn-source" class:active={selectedSourceType === 'system'} on:click={() => selectedSourceType = 'system'}>
        Sistema
      </button>
    </Tooltip>
  </div>

  <div class="toolbar-group">
    {#if selectedSourceType === 'mic'}
      <Tooltip text="Selecciona el dispositivo de entrada de audio (micrófono o interfaz).">
        <select bind:value={selectedDeviceId} class="sel-device">
          {#each $availableSources as dev}
            <option value={dev.deviceId}>{dev.label}</option>
          {/each}
        </select>
      </Tooltip>
    {:else}
      <span class="hint">Comparte una pestaña con audio</span>
    {/if}
  </div>

  <div class="toolbar-group">
    <Tooltip text="Inicia o detiene la adquisición de la señal. RUN: captura continua. STOP: congela la pantalla.">
      <button
        class="btn-run"
        class:running={$isRunning}
        on:click={toggleRunning}
        disabled={$audioState === 'error'}
      >
        {$isRunning ? '■ DETENER' : '▶ RUN'}
      </button>
    </Tooltip>
  </div>

  <div class="toolbar-divider"></div>

  <div class="toolbar-group mode-group">
    <Tooltip text="Mono: un solo canal. Stereo: dos canales (CH1 izquierdo, CH2 derecho). Add: suma de canales. Sub: resta (CH1-CH2). XY: modo Lissajous.">
      {#each ['mono', 'stereo', 'add', 'sub', 'xy'] as m}
        <button
          class="btn-mode"
          class:active={$mode === m}
          on:click={() => setMode(m)}
        >
          {m.toUpperCase()}
        </button>
      {/each}
    </Tooltip>
  </div>

  <div class="toolbar-divider"></div>

  <Tooltip text="Ajusta automáticamente Volts/Div y Time/Div para mostrar la señal correctamente centrada con ~4 ciclos visibles.">
    <button
      class="btn-auto"
      class:flash={autoFlash}
      on:click={() => {
        autoscale()
        autoFlash = true
        setTimeout(() => autoFlash = false, 400)
      }}
    >
      AUTO
    </button>
  </Tooltip>

  <div class="toolbar-divider"></div>

    <Tooltip text="Alternar entre modo laboratorio y pantalla completa de la app (solo layout). F11 para pantalla completa nativa del navegador.">
    <button class="btn-icon" on:click={toggleFullscreen}>
      {$layoutMode === 'lab' ? '⛶' : '⊞'}
    </button>
  </Tooltip>
</div>

<style>
  .toolbar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    background: #111;
    border-bottom: 1px solid #222;
    flex-wrap: wrap;
  }
  .toolbar-group {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .toolbar-divider {
    width: 1px;
    height: 24px;
    background: #333;
    margin: 0 4px;
  }
  button {
    background: #1a1a1a;
    color: #aaa;
    border: 1px solid #333;
    padding: 4px 10px;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    border-radius: 3px;
    transition: all 0.15s;
  }
  button:hover { background: #222; }
  button.active { background: #1a3a2a; color: #00ff88; border-color: #00ff88; }
  button.running { background: #3a1a1a; color: #ff4444; border-color: #ff4444; }
  button:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-source { min-width: 60px; }
  .btn-mode { font-size: 10px; padding: 3px 6px; }
  .btn-icon { font-size: 16px; padding: 2px 8px; }
  .btn-auto { color: #ffaa00; border-color: #664400; min-width: 50px; }
  .btn-auto:hover { background: #332200; }
  .btn-auto.flash {
    background: #ffaa00;
    color: #111;
    animation: pulse 0.4s ease-out;
  }
  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(255, 170, 0, 0.6); }
    100% { box-shadow: 0 0 0 10px rgba(255, 170, 0, 0); }
  }
  select {
    background: #1a1a1a;
    color: #ccc;
    border: 1px solid #333;
    padding: 4px 8px;
    font-family: inherit;
    font-size: 12px;
    border-radius: 3px;
    max-width: 200px;
  }
  .hint {
    color: #666;
    font-size: 11px;
    padding: 0 8px;
  }
</style>
