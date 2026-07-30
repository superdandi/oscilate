<script>
  let { text = '', children } = $props()
  let visible = $state(false)
  let timer

  function show() {
    clearTimeout(timer)
    timer = setTimeout(() => visible = true, 400)
  }

  function hide() {
    clearTimeout(timer)
    visible = false
  }
</script>

<span
  class="tooltip-wrapper"
  role="none"
  tabindex="-1"
  onmouseenter={show}
  onmouseleave={hide}
  onfocusin={show}
  onfocusout={hide}
>
  {@render children()}
  {#if visible}
    <div class="tooltip-bubble">{text}</div>
  {/if}
</span>

<style>
  .tooltip-wrapper {
    position: relative;
    display: inline-flex;
  }
  .tooltip-bubble {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    background: #1a1a1a;
    color: #ccc;
    border: 1px solid #444;
    border-radius: 4px;
    padding: 6px 10px;
    font-size: 11px;
    line-height: 1.4;
    z-index: 1000;
    pointer-events: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    max-width: 300px;
    width: max-content;
  }
  .tooltip-bubble::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: #444;
  }
</style>
