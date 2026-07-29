<script>
  import CRTScreen from './CRTScreen.svelte'
  import Toolbar from './Toolbar.svelte'
  import VerticalPanel from './VerticalPanel.svelte'
  import HorizontalPanel from './HorizontalPanel.svelte'
  import TriggerPanel from './TriggerPanel.svelte'
  import DisplayPanel from './DisplayPanel.svelte'
  import MeasurementPanel from './MeasurementPanel.svelte'
  import AcquisitionPanel from './AcquisitionPanel.svelte'
</script>

<div class="lab-layout">
  <Toolbar />

  <div class="main-area">
    <div class="crt-section">
      <CRTScreen />
    </div>

    <div class="controls-section">
      <div class="controls-scroll">
        <VerticalPanel />
        <HorizontalPanel />
        <TriggerPanel />
        <DisplayPanel />
        <MeasurementPanel />
        <AcquisitionPanel />
      </div>
    </div>
  </div>
</div>

<style>
  .lab-layout {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #0a0a0a;
  }
  .main-area {
    flex: 1;
    display: flex;
    overflow: hidden;
  }
  .crt-section {
    flex: 1;
    min-width: 0;
    padding: 8px;
  }
  .controls-section {
    width: 280px;
    min-width: 280px;
    overflow-y: auto;
    border-left: 1px solid #222;
    background: #0d0d0d;
  }
  .controls-scroll {
    height: 100%;
    overflow-y: auto;
  }
  .controls-scroll::-webkit-scrollbar {
    width: 4px;
  }
  .controls-scroll::-webkit-scrollbar-track {
    background: #111;
  }
  .controls-scroll::-webkit-scrollbar-thumb {
    background: #333;
    border-radius: 2px;
  }
</style>
