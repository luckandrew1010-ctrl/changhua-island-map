---
name: hex-island-3d-map
description: >-
  Build interactive 3D hexagonal floating-island diorama web maps (inspired by
  HEART 政策島 and Taichung 3D Islands) using Three.js r160, CSS2DRenderer,
  Blender procedural GLB landmarks, cute cartoon roaming agents, 4-time-of-day
  lighting cycles, and optional Lyria 3 BGM + Gemini TTS voice narration. Use
  whenever the user asks to create a "政策島" / "hex island" / "3D 浮島地圖" /
  interactive miniature 3D city/campus/mall/policy diorama with floating labels,
  cross-island flow arcs, or voice-guided 3D landmarks.
---

# 3D Hexagonal Floating-Island Diorama Map (`hex-island-3d-map`)

Build a zero-build-step, responsive, interactive 3D miniature diorama web application where real-world locations (policies, malls, universities, attractions, campuses) sit on pointy-top hexagonal floating islands connected by bridges, elevated transit viaducts, animated 3D flow arcs, and cute cartoon walkers.

## Core Design Principles

1. **Zero-build ES Modules + Lightweight Local Python Server**:
   - Use pure HTML5 + CSS + native ES Modules with `<script type="importmap">` pointing to Three.js `r160`.
   - Serve via a small Python `ThreadingHTTPServer` (`server.py`) so `.glb` assets load without CORS issues, `/.env` and `/scripts/` stay blocked (`403`), and optional `/api/audio-status` + `/api/tts` endpoints work cleanly.
2. **Geography-Aware Hex Grid (`HEX_R = 2.02`, `HEX_SPACING = 2.34`)**:
   - Arrange islands on axial coordinates `(q, r)` reflecting real-world relative geography so natural water canals appear between tiles (`HEX_SPACING > HEX_R`) and adjacent neighbors (`hexDist === 1`) automatically link via bridges and form a shortest-path navigation graph.
3. **Editorial Cream & Terracotta UI + Hybrid CSS2DRenderer**:
   - Keep 3D rendering in `<canvas>` and crisp typography/pills in `#labels` (`CSS2DRenderer`), paired with a right-hand searchable/filterable index sidebar (`318px`), a left floating detail drawer, a collapsible live City Log, and 4 time-of-day presets (`dawn`, `day`, `dusk`, `night`).
4. **Never Hardcode Secrets**:
   - Always load `OPENROUTER_API_KEY` from `.env` or environment variables, keep `.env` in `.gitignore`, and provide `.env.example`.

## Reference Architecture & Conventions

Read [references/architecture-and-conventions.md](./references/architecture-and-conventions.md) for the exact axial coordinate formulas, Blender-to-Three.js coordinate mapping (`x_three = x_bl, z_three = -y_bl`), material naming conventions (`Mat_WinWarm`, `Mat_WinCool`, `Mat_LampGlow`, `Mat_Glass`), PCM-to-WAV wrapping, and UI palette tokens.

## Step-by-Step Build Workflow

### 1. Define Domain Dataset (`data.js`)
- Map out **10–35 islands** across 2–4 clear categories (e.g., `百貨商場`, `大專院校`, `觀光夜市`, `景點地標`).
- Assign each island: `id`, `num`, `name`, `subtitle`, `district`, `category`, axial `(q, r)`, `accentColor`, `deckColor`, `transit`, `summary`, and 3 `items` (`title`, `tag`, `desc`).
- Define **cross-island flows** (`F1..Fn`): `{ id, title, from, to, color, resource, desc }` connecting meaningful real-world pairs.

### 2. Author Procedural 3D Landmarks in Blender (`blender/build_scene.py` → `assets/*.glb`)
- Check if Blender CLI is available (`blender --version`). If available, build one hexagonal base + distinct recognizable low-poly landmark per `Island_<id>` group, plus an elevated highway/viaduct and animated hero props (e.g. `FerrisWheel` with `FerrisPod_*` children).
- Convert Blender coordinates to Three.js by placing each island at `(x_three, -z_three, 0.0)` in Blender so after glTF Y-up export it aligns exactly with `axialToWorld(q, r)`.
- Use named emissive materials (`Mat_WinWarm`, `Mat_WinCool`, `Mat_LampGlow`) so Three.js can register and fade them dynamically during dusk/night transitions.
- Disable `castShadow` on continuously rotating/moving GLB parts (`FerrisWheel`) so static shadow maps (`renderer.shadowMap.autoUpdate = false`) do not leave frozen ghost shadows.
- Fallback when Blender is not installed: generate the hex tiles, bridges, viaducts, and procedural landmarks directly in `world.js` using Three.js primitives (`CylinderGeometry(r, r, h, 6)`, `RoundedBoxGeometry`).

### 3. Build Environment, Characters, Simulation & Audio Modules
- **`environment.js`**: Sky dome `ShaderMaterial` (`uZenith`, `uHorizon`, `uGround`), water plane + ripple rings, directional sun + hemisphere light, and `setTimeOfDay(preset)` + `registerEmissive(mat, maxIntensity)`.
- **`world.js`**: `axialToWorld(q, r)`, adjacency graph (`dist === 1`), `GLTFLoader` setup, dynamic CSS2D label height adjustment from `Box3.setFromObject(group).max.y`, viaduct car animation, and pointer raycasting via `obj.userData.islandId`.
- **`characters.js`**: Cute chibi/2-head-tall cartoon walkers (oversized head, blush cheeks, hat/glasses variants, carried shopping bag or gift box, blob shadow, walking limb swing) moving along shortest paths across bridges.
- **`simulation.js`**: BFS shortest path over `world.adjacency`, raised `CatmullRomCurve3` tube arcs for flows, active flow highlighting, and live timestamped `CITY LOG` callbacks.
- **`audio.js` + `server.py` + `scripts/generate_bgm.py`** *(optional if user wants audio)*:
  - Generate loopable BGM with OpenRouter `google/lyria-3-clip-preview`.
  - Expose `POST /api/tts` calling OpenRouter `google/gemini-3.8-flash-tts` (`Zephyr`), wrapping raw `audio/pcm` streams into RIFF WAV (`24000 Hz`, `16-bit`, mono) and caching to `assets/audio/tts/<id>.wav`.
  - Duck BGM volume (`0.28` -> `0.06`) while TTS narration plays.

### 4. Wire UI & Verify in Real Browser
- Start `server.py` locally (`PORT=8769 python server.py`).
- Launch the `browser` subagent (`Model: "flash"`) to verify:
  1. Zero console errors and zero failed network requests; loading overlay hides after GLB loads.
  2. Time-of-day switching (`清晨` / `白天` / `黃昏` / `夜晚`) updates sky, water, UI theme (`data-theme="night"`), and emissive windows.
  3. Clicking an island in the sidebar or 3D scene smoothly lerps `OrbitControls`, opens the left detail drawer, and updates active labels/flows.
  4. Category filter pills, keyword search, `地標總覽 / 交通動線` tabs, and `鳥瞰 / 全景 (Esc)` work cleanly.
- Inspect captured screenshots via `read_file` before delivering or pushing to Git.
