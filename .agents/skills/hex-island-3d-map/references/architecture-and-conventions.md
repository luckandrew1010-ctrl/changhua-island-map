# Architecture & Conventions Reference

## 1. Pointy-Top Hexagonal Axial Grid

Both Blender (`blender/build_taichung_malls.py`) and Three.js (`world.js`) must share identical constants and projection math:

```js
export const HEX_R = 2.02;
export const HEX_SPACING = 2.34; // > HEX_R leaves water canals between islands

export function axialToWorld(q, r) {
  const x = HEX_SPACING * Math.sqrt(3) * (q + r / 2);
  const z = HEX_SPACING * 1.5 * r;
  return new THREE.Vector3(x, 0, z);
}
```

### Blender Z-up to glTF/Three.js Y-up Mapping
Because glTF export maps Blender `(X, Y, Z)` to Three.js `(X, Z, -Y)`:
```python
def hex_to_blender(q, r):
    x_three = HEX_SPACING * math.sqrt(3.0) * (q + r / 2.0)
    z_three = HEX_SPACING * 1.5 * r
    return Vector((x_three, -z_three, 0.0))
```

### Hex Neighbor Adjacency
Two axial coordinates `(q1, r1)` and `(q2, r2)` are adjacent (connected by a bridge) iff:
```js
const dq = a.q - b.q;
const dr = a.r - b.r;
const dist = (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
const isAdjacent = dist === 1;
```

---

## 2. GLB Hierarchy & Material Contract

- **Island Root Groups**: Name each island parent object `Island_<id>` (matching `ISLANDS[i].id` in `data.js`). `world.js` walks ancestors (`resolveIslandId`) to bind `obj.userData.islandId` for raycasting and computes `Box3.max.y` to float the CSS2D label cleanly above the tallest landmark (`Math.max(1.55, maxY + 0.36)`).
- **Rotating Props**: Name rotating wheels `FerrisWheel` and passenger cabins `FerrisPod_*`. Counter-rotate cabins (`pod.rotation.z = -wheel.rotation.z`) and set `castShadow = false` on wheel meshes so static shadows (`renderer.shadowMap.autoUpdate = false`) do not leave frozen ghost shadows.
- **Dynamic Night Emissives**:
  - `Mat_WinWarm`: `#ffbe55`, max emissive intensity `1.9`
  - `Mat_WinCool`: `#58c7ff`, max emissive intensity `1.65`
  - `Mat_LampGlow`: `#ffd369`, max emissive intensity `2.3`
  - `Mat_Glass`: `transparent = true`, `opacity = 0.72`, `roughness = 0.12`, `metalness = 0.25`

---

## 3. Editorial Color Tokens (`ui.css`)

```css
:root {
  --coral: #db6a41;
  --ink: #211d1d;
  --cream: #fff8f4;
  --yellow: #fcea8b;
  --line: rgba(33, 29, 29, 0.15);
  --muted: #78685e;
  --bg: #e7d9cd;
  --sidebar-w: 318px;
}
```
Toggle `document.body.dataset.theme = 'night'` when `presetKey === 'night'` so the HUD, sidebar, detail drawer, and CSS2D pills switch smoothly to dark slate glass (`#141923`).

---

## 4. Audio & TTS Server Contract (`server.py`)

- Read `OPENROUTER_API_KEY` from `os.environ` first, then `.env`. Never expose `/.env`, `/scripts/`, or `/server.py` over HTTP (`403 Forbidden`).
- `GET /api/audio-status` -> `{ hasBgm, bgmUrl, ttsReady, ttsModel, voice }`.
- `POST /api/tts` with `{ id, text }`:
  - Sanitize `id` (`re.sub(r"[^a-zA-Z0-9_-]", "", raw_id)`) and cache to `assets/audio/tts/<safe_id>.wav`.
  - Call OpenRouter `https://openrouter.ai/api/v1/chat/completions` with `model: "google/gemini-3.8-flash-tts"`, `stream: true`, `modalities: ["audio", "text"]`, `audio: { voice: "Zephyr", format: "pcm16" }`.
  - If response chunks return raw PCM (`audio/pcm;rate=24000;channels=1`), wrap with Python `wave` (`sampwidth=2`, `framerate=24000`, `nchannels=1`) into standard RIFF `.wav` bytes before caching and returning.
  - Handle `ConnectionAbortedError` / `BrokenPipeError` quietly when users click between islands rapidly.
