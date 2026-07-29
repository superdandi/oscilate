<script>
  import { onMount } from 'svelte'
  import { listAudioDevices } from '../audio/sources.js'
  import { setSource, stopEngine } from '../audio/engine-manager.js'
  import { audioState, isRunning } from '../stores/audio.js'
  import { mode } from '../stores/controls.js'
  import { layoutMode, availableSources } from '../stores/ui.js'

  let selectedSourceType = 'mic'
  let selectedDeviceId = 'default'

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
    <button class="btn-source" class:active={selectedSourceType === 'mic'} on:click={() => selectedSourceType = 'mic'}>
      Mic
    </button>
    <button class="btn-source" class:active={selectedSourceType === 'system'} on:click={() => selectedSourceType = 'system'}>
      Sistema
    </button>
  </div>

  <div class="toolbar-group">
    {#if selectedSourceType === 'mic'}
      <select bind:value={selectedDeviceId} class="sel-device">
        {#each $availableSources as dev}
          <option value={dev.deviceId}>{dev.label}</option>
        {/each}
      </select>
    {:else}
      <span class="hint">Comparte una pestaña con audio</span>
    {/if}
  </div>

  <div class="toolbar-group">
    <button
      class="btn-run"
      class:running={$isRunning}
      on:click={toggleRunning}
      disabled={$audioState === 'error'}
    >
      {$isRunning ? '■ DETENER' : '▶ RUN'}
    </button>
  </div>

  <div class="toolbar-divider"></div>

  <div class="toolbar-group mode-group">
    {#each ['mono', 'stereo', 'add', 'sub', 'xy'] as m}
      <button
        class="btn-mode"
        class:active={$mode === m}
        on:click={() => setMode(m)}
      >
        {m.toUpperCase()}
      </button>
    {/each}
  </div>

  <div class="toolbar-divider"></div>

  <button class="btn-icon" on:click={toggleFullscreen} title="Pantalla completa">
    {$layoutMode === 'lab' ? '⛶' : '⊞'}
  </button>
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
