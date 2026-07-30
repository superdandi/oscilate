<script>
  import CRTScreen from './CRTScreen.svelte'
  import Tooltip from './Tooltip.svelte'
  import { layoutMode } from '../stores/ui.js'

  function exitFullscreen() {
    layoutMode.set('lab')
  }
</script>

<div class="fullscreen-layout">
  <CRTScreen />

  <Tooltip text="Volver al modo laboratorio con controles. Atajo: Esc.">
    <button class="exit-btn" on:click={exitFullscreen}>
      ⊞ SALIR
    </button>
  </Tooltip>
</div>

<style>
  .fullscreen-layout {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #000;
    position: relative;
  }
  .fullscreen-layout :global(.crt-container) {
    border: none;
    border-radius: 0;
  }
  .exit-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(0,0,0,0.6);
    color: #666;
    border: 1px solid #333;
    padding: 4px 12px;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    border-radius: 3px;
    opacity: 0.4;
    transition: opacity 0.2s;
  }
  .exit-btn:hover {
    opacity: 1;
    color: #0cf;
  }
</style>
