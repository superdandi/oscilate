# Osciloscopio Web

Osciloscopio digital basado en navegador, utilizando Web Audio API y Canvas 2D.
Captura audio desde micrófono o salida del sistema y lo visualiza como forma de onda
en tiempo real, con controles profesionales similares a un osciloscopio de laboratorio.

---

## Índice

1. [Resumen del proyecto](#1-resumen-del-proyecto)
2. [Investigación previa](#2-investigación-previa)
3. [Arquitectura del sistema](#3-arquitectura-del-sistema)
4. [Decisiones de diseño](#4-decisiones-de-diseño)
5. [Guía de uso](#5-guía-de-uso)
6. [Referencia técnica](#6-referencia-técnica)
7. [Bitácora de desarrollo](#7-bitácora-de-desarrollo)
8. [Trabajo futuro](#8-trabajo-futuro)

---

## 1. Resumen del proyecto

### Objetivo

Desarrollar un osciloscopio digital que funcione completamente en el navegador web,
permitiendo visualizar señales de audio en tiempo real provenientes de:

- Micrófono del sistema
- Audio de pestañas/pantalla (workaround con `getDisplayMedia`)
- Dispositivos loopback virtuales (PipeWire, BlackHole, VoiceMeeter)

### Funcionalidades principales

| Funcionalidad | Estado |
|--------------|--------|
| Captura de micrófono (RAW, sin procesamiento) | ✅ Fase 1 |
| Captura de audio del sistema (getDisplayMedia) | ⬜ Fase 4 |
| Visualización de forma de onda (mono) | ✅ Fase 1 |
| Visualización estéreo (CH1 + CH2) | ✅ Fase 1 |
| Grid 8×10 divisiones | ✅ Fase 1 |
| Controles: V/Div, T/Div, posición | ✅ Fase 1 |
| Trigger: level, slope, mode (auto/normal/single) | ✅ Fase 1 |
| Coupling AC/DC/GND | ✅ Fase 1 |
| Modo XY (Lissajous) | ⬜ Fase 3 |
| Espectro FFT | ⬜ Fase 3 |
| Persistencia | ⬜ Fase 3 |
| Mediciones automáticas (Vpp, Vrms, Freq, Period) | ✅ Fase 1 |
| Cursors | ⬜ Fase 3 |
| Efecto CRT | ✅ Fase 1 |
| Layout laboratorio (pantalla izq + controles der) | ✅ Fase 1 |
| Pantalla completa | ✅ Fase 1 |
| Autoset | ⬜ Fase 4 |
| Generador de señal interno | ⬜ Fase 4 |

### Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Build | Vite | 6.x |
| UI Framework | Svelte | 5.x |
| Audio | Web Audio API (AnalyserNode) | Nativo |
| Renderizado | Canvas 2D | Nativo |
| Captura | getUserMedia / getDisplayMedia | Nativo |

---

## 2. Investigación previa

### 2.1 Tecnologías evaluadas

#### Web Audio API vs AudioWorklet vs ScriptProcessorNode

| API | Ventajas | Desventajas | Veredicto |
|-----|----------|-------------|-----------|
| **AnalyserNode** | Nativo, sin overhead en main thread, API síncrona para leer datos | FFT limitada a potencias de 2, sin acceso muestra a muestra | ✅ **Elegido** — perfecto para osciloscopio |
| AudioWorklet | Acceso muestra a muestra, procesamiento en hilo dedicado | Mayor complejidad, overhead de postMessage | ❌ Innecesario para waveform básica |
| ScriptProcessorNode | Simple | Deprecado, corre en main thread, glitches | ❌ No usar |

**Conclusión:** `AnalyserNode` con `fftSize=2048` y `smoothingTimeConstant=0` ofrece
1024 puntos de forma de onda por canal, suficiente para un osciloscopio responsivo.

#### Canvas 2D vs WebGL vs SVG

| API | Ventajas | Desventajas | Veredicto |
|-----|----------|-------------|-----------|
| **Canvas 2D** | Simple, suficiente para 1024 pts @60fps, fácil debugging | Sin aceleración 3D | ✅ **Elegido** — 60k lineTo/s es trivial |
| WebGL | Alto rendimiento, miles de puntos | Complejidad innecesaria | ❌ Overkill para este caso |
| SVG | Resolución independiente | Lento para updates frecuentes | ❌ No apto para 60fps |

**Prueba de rendimiento:** 1024 puntos × 60fps = ~61k operaciones de línea/segundo.
Canvas 2D maneja esto sin problemas en cualquier navegador moderno.

#### Svelte vs Vanilla vs React

| Framework | Ventajas | Desventajas | Veredicto |
|-----------|----------|-------------|-----------|
| **Svelte** | Reactivo, bundle pequeño, compilado | Ecosistema menor que React | ✅ **Elegido** — ideal para herramientas |
| Vanilla JS | Sin dependencias | Mayor boilerplate para reactividad | ❌ Preferencia del usuario por Svelte |
| React | Gran ecosistema | Bundle pesado, re-renders innecesarios | ❌ Overkill para esta app |

### 2.2 APIs de captura de audio

#### Micrófono: `getUserMedia({ audio: ... })`

- Permite acceso a micrófonos del sistema
- **Crítico:** desactivar `echoCancellation`, `noiseSuppression` y `autoGainControl`
  con `{ exact: false }` para obtener señal RAW
- `deviceId` permite seleccionar un micrófono específico
- `channelCount: { ideal: 2 }` solicita estéreo si el dispositivo lo soporta

#### Audio del sistema: `getDisplayMedia({ audio: true })`

- Única API en browser para capturar audio de salida
- **Requiere** `video: true` por especificación (se descarta inmediatamente)
- Solo disponible al compartir una **pestaña** del navegador (no ventana/pantalla completa)
- El video se descarta llamando `track.stop()` en la pista de video

#### Dispositivos loopback nativos (alternativa recomendada)

| SO | Herramienta | Descripción |
|----|-------------|-------------|
| Linux | PipeWire + `pw-loopback` | Crea dispositivo de entrada virtual que captura salida del sistema |
| macOS | BlackHole | Driver de audio virtual, aparece como dispositivo de entrada |
| Windows | VoiceMeeter / Stereo Mix | Similar, crea entrada loopback |

Con loopback nativo, se usa `getUserMedia({ deviceId: 'dispositivo_loopback' })`
— sin necesidad de `getDisplayMedia`.

### 2.3 Proyectos de referencia

- **MDN Voice-change-O-Matic** — Demostración de Web Audio API con AnalyserNode
- **espruino/webaudio-oscilloscope** — Osciloscopio simple con canvas
- **kevincennis/Scope** — Osciloscopio web con trigger

---

## 3. Arquitectura del sistema

### 3.1 Diagrama de flujo de señal

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FUENTES DE AUDIO                              │
│                                                                          │
│  ┌──────────────┐    ┌──────────────────┐    ┌──────────────────────┐   │
│  │  getUserMedia│    │ getDisplayMedia   │    │ Loopback nativo      │   │
│  │  (micrófono) │    │ (audio sistema)   │    │ (PipeWire/BlackHole) │   │
│  │  RAW signal  │    │ video descartado  │    │ = getUserMedia       │   │
│  └──────┬───────┘    └────────┬─────────┘    └──────────┬───────────┘   │
│         └─────────────────────┼─────────────────────────┘               │
│                               ▼                                         │
│                     MediaStream (audio track)                           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────────┐
│                           AudioContext                                  │
│                                                                          │
│  MediaStreamAudioSourceNode                                              │
│         │                                                                │
│         ▼                                                                │
│  ChannelSplitterNode(splitter)                                           │
│    ├── output 0 (Left) ──► AnalyserNode CH1 (fftSize=2048, smoothing=0) │
│    └── output 1 (Right) ──► AnalyserNode CH2 (fftSize=2048, smoothing=0)│
│                                                                          │
│  Cada frame (rAF a 60fps):                                              │
│    getFloatTimeDomainData() → Float32Array[1024] (valor -1 a 1)         │
│    getByteFrequencyData()   → Uint8Array[512]   (valor 0 a 255)         │
│                                                                          │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────────┐
│                        Svelte Stores (reactivos)                         │
│                                                                          │
│  $timeDomainData = { ch1: Float32Array, ch2: Float32Array }             │
│  $freqData       = { ch1: Uint8Array, ch2: Uint8Array }                 │
│  $sampleRate     = 48000 (o la frecuencia del dispositivo)              │
│  $controls       = { voltsPerDiv, timePerDiv, trigger, ... }            │
│                                                                          │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────────┐
│                       Canvas Rendering (rAF @60fps)                      │
│                                                                          │
│  1. clearRect() ──► fondo negro                                          │
│  2. drawGrid()  ──► graticula 8×10 + subdivisiones                      │
│  3. drawWaveform() ──► traza(s) CH1 (verde) / CH2 (naranja)            │
│  4. drawMeasurements() ──► Vpp, Freq, Period en esquina superior        │
│  5. drawCRTEffect() ──► scanlines + viñeteado                           │
│  6. drawInfo() ──► V/Div, T/Div, trigger en barra inferior              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Diagrama de componentes

```
┌────────────────────────────────────────────────────────────┐
│                        App.svelte                          │
│  - Maneja keyboard shortcuts (F11, Esc)                    │
│  - Renderiza LabLayout o FullscreenLayout                  │
│  - Orquestra ciclo de vida del AudioEngine                 │
└──────────┬──────────────────────────────────┬──────────────┘
           │                                  │
           ▼                                  ▼
┌──────────────────────┐    ┌──────────────────────────────┐
│    LabLayout.svelte  │    │  FullscreenLayout.svelte     │
│  ┌──────┐ ┌────────┐ │    │  ┌──────────────────────┐   │
│  │Toolbar│ │CRT     │ │    │  │     CRTScreen        │   │
│  ├──────┤ │Screen  │ │    │  │     (pantalla        │   │
│  │Vertical │       │ │    │  │     completa)        │   │
│  │Horizontal│       │ │    │  └──────────────────────┘   │
│  │Trigger ├────────┤ │    └──────────────────────────────┘
│  │Display │ │       │ │
│  │Measure │ │       │ │
│  │Acq.    │ │       │ │
│  └────────┘ └───────┘ │
└──────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                    AudioEngine.js                           │
│  - Crea/administra AudioContext                            │
│  - Conecta fuentes (MediaStream → SourceNode → Splitter)   │
│  - Crea AnalyserNodes para CH1 y CH2                       │
│  - Bucle rAF: lee datos y actualiza stores                 │
│  - Maneja limpieza (stop, destroy, memory management)      │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                    Rendering modules                        │
│  grid.js          - Graticula 8×10 con subdivisiones       │
│  waveform.js      - Dibujo de forma de onda con trigger    │
│  crt-effect.js    - Scanlines + viñeteado                  │
│  measurements.js  - Cálculos: Vpp, Vrms, Freq, Period     │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                    Stores (Svelte writable stores)          │
│  audio.js     - timeDomainData, freqData, sampleRate, etc. │
│  controls.js  - voltsPerDiv, timePerDiv, trigger, display  │
│  ui.js        - layoutMode, availableSources, activeView   │
└────────────────────────────────────────────────────────────┘
```

---

## 4. Decisiones de diseño

### 4.1 Por qué Svelte 5

- **Bundle pequeño**: ~68KB minificado + gzip (~25KB)
- **Reactividad sin virtual DOM**: actualizaciones eficientes
- **Stores**: `writable` de Svelte permite estado compartido reactivo entre componentes
- **Ciclo de vida**: `onMount`/`onDestroy` para manejo de Canvas y AudioContext
- **`bind:this`**: acceso directo al elemento Canvas sin queries DOM

### 4.2 Por qué Canvas 2D

- **Suficiente rendimiento**: 1024 puntos × 60fps es trivial para Canvas 2D
- **Control total**: cada píxel es dibujado explícitamente
- **`devicePixelRatio`**: soporte nativo para HiDPI
- **Sin dependencias**: no requiere bibliotecas externas

### 4.3 Layout laboratorio vs pantalla completa

**Modo laboratorio:**
- CRT screen a la izquierda (flex: 1, ocupa espacio disponible)
- Panel de controles a la derecha (280px fijo)
- Imita osciloscopio de banco Tektronix TDS

**Pantalla completa:**
- Solo la animación del CRT ocupa toda la ventana
- Botón "SALIR" semi-transparente en esquina superior derecha
- F11: pantalla completa nativa del navegador (la app sincroniza layout automáticamente)
- Ctrl+F o botón en la toolbar: solo toggle del layout app (sin browser fullscreen)

| Acción | Browser FS | layoutMode |
|--------|-----------|------------|
| F11 | toggle nativo | sincronizado vía `fullscreenchange` |
| Ctrl+F | no | toggle |
| Toolbar click | no | toggle |
| Esc (con browser FS) | sale (navegador) | `fullscreenchange` → `'lab'` |
| Esc (sin browser FS, app FS) | - | sale a `'lab'` |

### 4.4 fftSize=2048, smoothingTimeConstant=0

| Parámetro | Valor | Razón |
|-----------|-------|-------|
| `fftSize` | 2048 | 1024 puntos de forma de onda (~42ms a 48kHz) |
| `frequencyBinCount` | 1024 | Datos time-domain para dibujar |
| `smoothingTimeConstant` | 0 | Sin promediado entre frames — respuesta inmediata |
| Formato datos | `getFloatTimeDomainData` | Precisión completa (-1 a 1) en Float32Array |

### 4.5 Manejo de Mono / Stereo

- **Mono**: usa solo CH1 (canal izquierdo del splitter)
- **Stereo**: CH1 (izquierdo, verde) + CH2 (derecho, naranja)
- **Add**: CH1 + CH2 (suma algebraica)
- **Sub**: CH1 - CH2 (diferencia)
- **XY**: CH1 en eje X, CH2 en eje Y (figuras Lissajous)

### 4.6 Captura RAW (sin procesamiento)

```js
const constraints = {
  audio: {
    echoCancellation: { exact: false },
    noiseSuppression:  { exact: false },
    autoGainControl:   { exact: false }
  }
}
```

El `{ exact: false }` es obligatorio. Sin `exact`, el browser trata `false` como
`ideal` y puede aplicar procesamiento si el hardware no permite desactivarlo.
Con `exact`, la promesa rechaza si no se puede garantizar señal RAW.

---

## 5. Guía de uso

### 5.1 Inicio rápido

```bash
cd osciloscopio-web
npm install
npm run dev
# Abrir http://localhost:5173
```

### 5.2 Capturar micrófono

1. Seleccionar "Mic" en la toolbar
2. Elegir dispositivo del dropdown (si hay varios)
3. Presionar **▶ RUN**
4. Conceder permiso de micrófono cuando el navegador lo solicite
5. Hablar o generar un tono cerca del micrófono

### 5.3 Capturar audio del sistema

Requisito: Chrome 105+ o Safari 18+.

1. Seleccionar "Sistema" en la toolbar
2. Presionar **▶ RUN**
3. En el diálogo de compartir pantalla, seleccionar una **pestaña** con audio
4. El video de la pestaña se descarta automáticamente, solo se captura el audio

**Alternativa nativa (recomendada):** Usar PipeWire (Linux), BlackHole (macOS)
o VoiceMeeter (Windows) para crear un dispositivo loopback, y luego seleccionarlo
como micrófono.

### 5.4 Controles del panel

#### VERTICAL

| Control | Descripción |
|---------|-------------|
| CH1 / CH2 | Botón toggle para habilitar/deshabilitar cada canal |
| V/Div | Volts por división (pasos: 2mV a 10V) |
| Pos | Posición vertical del canal (desplazamiento) |
| AC/DC/GND | Acoplamiento de la entrada |
| INV | Invertir polaridad de la señal |

#### HORIZONTAL

| Control | Descripción |
|---------|-------------|
| Time/Div | Tiempo por división (pasos: 1µs a 5s) |
| Pos H | Posición horizontal (desplazamiento) |
| XY | Modo Lissajous (CH1 vs CH2) |
| Zoom H | Zoom horizontal (1x a 50x). Expande la porción central de la señal |

#### TRIGGER

| Control | Descripción |
|---------|-------------|
| Source | Fuente del disparo: CH1, CH2, LINE |
| Level | Nivel de voltaje para el disparo (-1 a 1) |
| Slope | Pendiente: rising (↗) o falling (↘) |
| Auto/Norm/SGL | Modo de disparo |
| Holdoff | Tiempo de espera entre disparos |

#### DISPLAY

| Control | Descripción |
|---------|-------------|
| Intens | Intensidad del trazo (0.05 a 1) |
| Persist | Persistencia: OFF / VAR / INF |

#### TOOLBAR

| Control | Descripción |
|---------|-------------|
| Mic / Sistema | Selecciona fuente de captura (micrófono o audio del sistema) |
| Dispositivo | Menú desplegable para elegir el dispositivo de entrada |
| Run / Stop | Inicia o detiene la adquisición en tiempo real |
| **Modos** | |
| MONO | Muestra un solo canal (CH1). Para fuente mono, es la señal directa |
| STEREO | Muestra CH1 (verde) y CH2 (naranja) superpuestos, cada uno con su V/Div y posición |
| ADD | CH1 + CH2 en magenta. Útil para ver contenido común en ambos canales |
| SUB | CH1 − CH2 en amarillo. Revela diferencias entre canales |
| XY | Modo Lissajous: CH1 en eje X, CH2 en eje Y. Dibuja trayectoria conectada |
| AUTO | Ajusta automáticamente V/Div y Time/Div para que la señal ocupe ~70% vertical |
| Fullscreen | Alterna entre laboratorio (CRT + controles) y pantalla completa |

#### MEDICIÓN

| Medición | Descripción |
|----------|-------------|
| Vpp | Voltaje pico a pico |
| Vrms | Voltaje RMS |
| Vmax / Vmin | Voltaje máximo y mínimo |
| Freq | Frecuencia fundamental |
| Period | Período de la señal |

### 5.5 Atajos de teclado

| Tecla | Acción |
|-------|--------|
| F11 | Pantalla completa nativa del navegador (la app sincroniza vía `fullscreenchange`) |
| Ctrl+F | Alterna layout app entre laboratorio y fullscreen |
| Esc | Sale de layout fullscreen de la app (si no hay browser FS activo) |

---

## 6. Referencia técnica

### 6.1 API de módulos

#### `src/audio/AudioEngine.js`

Clase principal que maneja el pipeline de audio.

```js
class AudioEngine {
  async init()              // Crea AudioContext, solicita resume()
  async setSource(type, deviceId)  // 'mic' | 'system'
  connectStream(stream)     // Conecta MediaStream al pipeline
  startLoop()               // Inicia bucle rAF de lectura
  readData()                // Lee datos de AnalyserNodes, actualiza stores
  stopStream()              // Detiene stream actual
  stop()                    // Detiene stream + rAF
  destroy()                 // Limpieza completa, cierra AudioContext
}
```

#### `src/audio/sources.js`

Funciones para obtener streams de audio.

```js
listAudioDevices()          // → [{ deviceId, label, groupId }]
getMicStream(deviceId, channelCount)  // → MediaStream
getSystemAudioStream()                // → MediaStream
```

#### `src/rendering/grid.js`

```js
drawGrid(ctx, width, height)  // Dibuja graticula 8×10 + subdivisiones
```

#### `src/rendering/waveform.js`

```js
drawWaveform(ctx, width, height, data, options)
// options: { color, intensity, offset, scale, triggerLevel }
```

#### `src/rendering/crt-effect.js`

```js
drawCRTEffect(ctx, width, height, intensity)
// Aplica scanlines + viñeteado
```

#### `src/rendering/measurements.js`

```js
computeMeasurements(data, sampleRate, voltsPerDiv)
// → { Vpp, Vmax, Vmin, Vavg, Vrms, freq, period }
```

#### `src/utils/trigger.js`

```js
findTriggerPoint(data, level, slope)
// → index del punto de disparo, o -1 si no encuentra
```

#### `src/utils/autoscale.js`

```js
autoscale()
// Lee el buffer del canal activo, calcula V/Div ideal (señal al 70% vertical)
// y Time/Div ideal (~4 ciclos visibles). Resetea Zoom H a 1x.
// Usa nearestStep() para elegir el valor estándar más cercano.
// detectFrequency() usa cruce por cero con mediana para robustez.
```

#### `src/rendering/lissajous.js`

```js
drawLissajous(ctx, width, height, dataX, dataY, options)
// options: { color, intensity, scaleX, scaleY, offsetX, offsetY }
// Dibuja trayectoria X-Y centrada en la pantalla para modo XY.
```

### 6.2 Stores (estado global)

#### `stores/audio.js`

```js
audioContext     // writable(AudioContext | null)
audioState       // writable('idle' | 'running' | 'error')
timeDomainData   // writable({ ch1: Float32Array, ch2: Float32Array })
freqData         // writable({ ch1: Uint8Array, ch2: Uint8Array })
sampleRate       // writable(number)
channelCount     // writable(1 | 2)
sourceLabel      // writable(string)
isRunning        // writable(boolean)
```

#### `stores/controls.js`

```js
voltsPerDiv      // writable({ ch1: number, ch2: number })
timePerDiv       // writable(number)
position         // writable({ ch1: number, ch2: number })
hPosition        // writable(number)
channelEnabled   // writable({ ch1: boolean, ch2: boolean })
coupling         // writable({ ch1: 'AC'|'DC'|'GND', ch2: ... })
invert           // writable({ ch1: boolean, ch2: boolean })
trigger          // writable({ source, level, slope, mode, holdoff })
display          // writable({ intensity, persistence })
mode             // writable('mono'|'stereo'|'add'|'sub'|'xy')
acquisitionMode  // writable('sample'|'average'|'peak')
hZoom            // writable(number, default 1)
```

#### `stores/ui.js`

```js
layoutMode        // writable('lab' | 'fullscreen')
availableSources  // writable([{ deviceId, label, groupId }])
activeSourceId    // writable(string)
activeView        // writable('waveform')
showGrid          // writable(boolean)
showMeasurements  // writable(boolean)
```

### 6.3 Flujo de renderizado

```
requestAnimationFrame(draw)
  ├─ clearRect() en todo el canvas
  ├─ fillRect() fondo negro (#0a0f0d)
  ├─ drawGrid() si showGrid
  ├─ drawWaveform() para CH1 (verde #00ff88)
  ├─ drawWaveform() para CH2 (naranja #ff8800, si enabled y stereo)
  ├─ drawMeasurements() si showMeasurements
  ├─ drawCRTEffect() (scanlines + vignette)
  └─ drawInfo() (V/Div, T/Div, trigger status)
```

### 6.4 Cómo agregar una nueva vista

1. Crear módulo de renderizado en `src/rendering/` (ej. `spectrum.js`)
2. Agregar la opción de vista en `stores/ui.js` (`activeView`)
3. En `CRTScreen.svelte`, condicionar el renderizado según `_activeView`
4. Dibujar en el mismo canvas, dentro del bucle rAF existente

### 6.5 Manejo de memoria

```
Al cambiar de fuente:
  1. Detener todas las pistas del stream anterior (track.stop())
  2. Desconectar todos los nodos de audio (disconnect())
  3. Nullificar referencias para GC
  4. Conectar nueva fuente

Al destruir:
  1. Detener stream
  2. Cancelar rAF
  3. Cerrar AudioContext (ctx.close())
  4. Nullificar todo
```

---

## 7. Bitácora de desarrollo

### 2026-07-29 — Fase 1: Core

#### Investigación y planificación

- Se evaluaron tecnologías: Web Audio API, Canvas 2D, Svelte 5
- Se investigaron APIs de captura: getUserMedia, getDisplayMedia
- Se investigaron controles de osciloscopios profesionales (Tektronix TDS series)
- Se decidió: Vite + Svelte 5 + Web Audio API + Canvas 2D

#### Implementación

- **[+] Scaffolding**: Proyecto Vite + Svelte 5 con estructura de directorios
- **[+] Stores**: `audio.js`, `controls.js`, `ui.js` con Svelte writable stores
- **[+] AudioEngine**: Clase que maneja AudioContext, AnalyserNode, ChannelSplitter
- **[+] sources.js**: `listAudioDevices()`, `getMicStream()`, `getSystemAudioStream()`
- **[+] rendering/grid.js**: Graticula 8×10 con subdivisiones
- **[+] rendering/waveform.js**: Dibujo de forma de onda con trigger level line
- **[+] rendering/crt-effect.js**: Scanlines + viñeteado
- **[+] rendering/measurements.js**: Cálculos Vpp, Vrms, Freq, Period
- **[+] utils/trigger.js**: Algoritmo de edge trigger
- **[+] CRTScreen.svelte**: Canvas principal con bucle rAF
- **[+] Toolbar.svelte**: Selector fuente, RUN/STOP, modo, toggle fullscreen
- **[+] VerticalPanel.svelte**: CH1/CH2 con V/Div, Pos, Coupling, Invert
- **[+] HorizontalPanel.svelte**: Time/Div, Pos H, XY mode
- **[+] TriggerPanel.svelte**: Source, Level, Slope, Mode, Holdoff
- **[+] DisplayPanel.svelte**: Intensity, Persistence
- **[+] MeasurementPanel.svelte**: Tabla de mediciones automáticas
- **[+] AcquisitionPanel.svelte**: RUN/STOP, S-SEQ, acquisition mode
- **[+] LabLayout.svelte**: Layout laboratorio (CRT izq + controles der)
- **[+] FullscreenLayout.svelte**: Pantalla completa (solo CRT)
- **[+] App.svelte**: Integración + keyboard shortcuts (F11, Esc)
- **[+] DOCUMENTACION.md**: Documentación completa

#### Problemas encontrados

1. **Svelte 5 `$` prefix restriction**: La versión 5 de Svelte reserva el prefijo `$`
   para runes, por lo que variables como `let $storeValue` no están permitidas.
   **Solución:** Renombrar a `_storeValue` (underscore prefix) y usar auto-subscription
   `$storeName` solo en templates.

2. **HTML validation estricta en Svelte 5**: `<tr>` no puede ser hijo directo de `<table>`
   dentro de un bloque `{#each}`. **Solución:** Envolver en `<tbody>`.

3. **AudioContext state management**: El contexto comienza en "suspended" y debe
   `resume()` después de interacción de usuario. **Solución:** Inicialización lazy
   dentro del handler de RUN.

### 2026-07-29 — Fase 2: Controles avanzados

#### Implementación

- **[+] Modos de visualización**: MONO, STEREO, ADD, SUB, XY con renderizado diferenciado (`CRTScreen.svelte`)
- **[+] Lissajous**: Nuevo módulo `rendering/lissajous.js` para modo XY
- **[+] Zoom horizontal**: Store `hZoom` (1x–50x) + control en `HorizontalPanel.svelte` con `zoomSlice()`
- **[+] Autoscale**: Botón AUTO en toolbar + `utils/autoscale.js` — detecta pico y frecuencia, ajusta V/Div y Time/Div
- **[+] Toolbar documentada**: Tabla completa con todos los modos explicados

#### Problemas encontrados

4. **Store `.value()` mal usado como método**: En `autoscale.js` se usó `channelEnabled.value()`,
   `timeDomainData.value()` y `sampleRate.value()`. En Svelte 5, `.value` es una **propiedad getter**,
   no un método. Llamarlo con paréntesis ejecuta el valor retornado como función, lanzando
   `TypeError` silencioso. **Solución:** Usar `get(store)` de `svelte/store`.

---

## 8. Trabajo futuro

### Fase 2 — Profesional

- [ ] Modo estéreo completo (CH1 + CH2 independientes)
- [ ] Modos Add (CH1+CH2) y Sub (CH1-CH2)
- [ ] Trigger normal y single completos
- [ ] Mejora en la detección de frecuencia (autocorrelación)
- [ ] Indicador de estado de trigger (ARMED, TRIG'D, AUTO)

### Fase 3 — Multivista

- [ ] Espectro FFT (barras de frecuencia)
- [ ] Modo XY (Lissajous) completo
- [ ] Persistencia variable e infinita
- [ ] Cursors de voltaje y tiempo
- [ ] Mediciones avanzadas (rise time, fall time, duty cycle)
- [ ] Efecto CRT mejorado (phosphor decay simulado)

### Fase 4 — Completo

- [ ] Captura de audio del sistema con getDisplayMedia
- [ ] Guía para configurar loopback nativo (PipeWire, BlackHole, VoiceMeeter)
- [x] Autoscale (auto-ajuste de V/Div y T/Div)
- [ ] Generador de señal interno (seno, cuadrada, triángulo, rampa, ruido)
- [ ] Adquisición Single Sequence
- [ ] Modo Average y Envelope
- [ ] Exportación de captura (screenshot PNG, datos CSV)

### Futuro lejano

- [ ] Migrar a Electron con `desktopCapturer` para captura de sistema sin workaround
- [ ] Modo de disparo avanzado (pulse, video, runt)
- [ ] Decodificación de protocolos seriales (UART, I2C, SPI)
- [ ] Cursores de medición: líneas movibles en pantalla para medir ∆V y ∆T entre dos puntos
- [ ] Almacenamiento de formas de onda (referencia)
- [ ] Interfaz remota (WebSocket a sonda externa)

---

*Documentación generada durante el desarrollo del proyecto Osciloscopio Web.*
*Última actualización: 2026-07-29* (F11 nativo, matriz comportamiento fullscreen)
