<script>
  import { onMount } from 'svelte'
  import LabLayout from './components/LabLayout.svelte'
  import FullscreenLayout from './components/FullscreenLayout.svelte'
  import { layoutMode } from './stores/ui.js'
  import { destroyEngine } from './audio/engine-manager.js'

  let _layoutMode

  const unsub = layoutMode.subscribe(v => _layoutMode = v)

  function handleFullscreenChange() {
    layoutMode.set(document.fullscreenElement ? 'fullscreen' : 'lab')
  }

  function handleKeydown(e) {
    if (e.key === 'f' && e.ctrlKey) {
      e.preventDefault()
      layoutMode.update(v => v === 'lab' ? 'fullscreen' : 'lab')
    }
    if (e.key === 'Escape' && _layoutMode === 'fullscreen' && !document.fullscreenElement) {
      layoutMode.set('lab')
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      window.removeEventListener('keydown', handleKeydown)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      unsub()
      destroyEngine()
    }
  })
</script>

{#if _layoutMode === 'lab'}
  <LabLayout />
{:else}
  <FullscreenLayout />
{/if}
