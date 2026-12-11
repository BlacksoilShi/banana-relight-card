# WebGL Holographic Relighting Shader Parameter Table & Reference

Reference documentation for the ~200-line zero-dependency WebGL 1.0 fragment shader inside [src/relight-card.js](../src/relight-card.js).

---

## 1. Shader Uniforms & `<relight-card>` HTML Attributes

| HTML Attribute | GLSL Uniform | Type | Default | Recommended Range | Visual & Physical Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src` | `uTex` | `sampler2D` | — | Calibrated 2×2 PNG/JPG | Single 2×2 G-Buffer atlas (`Q1` Albedo, `Q2` Depth, `Q3` Normal, `Q4` Mask), sampled with 2-texel quadrant clamping to eliminate cross-quadrant bleeding |
| `depth` | `uDepth` | `float` | `0.068` | `0.035 – 0.110` | Parallax Occlusion Mapping (POM) ray-march amplitude (`28` linear + `6` binary refinement steps, mid-depth pivot at `0.45`, auto perimeter taper `0.045`) |
| `normal-scale` | `uNormalScale` | `float` | `1.28` | `0.60 – 2.00` | Tangent-space normal `(nx, ny)` slope multiplier. Higher values carve sharper metallic bevels & dragon scale highlights |
| `light-intensity` | `uLightPower` | `float` | `1.38` | `0.60 – 2.20` | Dynamic key spotlight radiance affecting wrap diffuse, GGX specular, Fresnel rim, and glass laminate glaze |
| `light-color` | `uLightColor` | `vec3` | `#fff5e0` | Any hex RGB | Key spotlight tint. Warm ivory (`#fff5e0`) flatters gold/bronze armor; cool silver (`#e6f2ff`) fits sci-fi/cyber cards |
| `rim-color` | `uRimColor` | `vec3` | `#5cd6ff` | Any hex RGB | Counter-positioned grazing Fresnel rim light color that traces 3D silhouette edges on tilt |
| `ambient` | `uAmbient` | `float` | `0.42` | `0.25 – 0.65` | Unshadowed base fill illumination. Lower values increase spotlight drama; higher values preserve bright anime/pastel art |
| `metallic` | `uMetallic` | `float` | `0.88` | `0.00 – 1.40` | Drives mask-weighted metallic roughness (`0.46 -> 0.17`) and tinted GGX specular intensity on subject armor/crystals |
| `shadow` | `uShadowStr` | `float` | `0.58` | `0.00 – 0.90` | 8-step heightfield soft relief self-shadowing cast from foreground structures onto recessed planes along `L` |
| `foil` | `uFoil` | `float` | `0.88` | `0.00 – 1.40` | Holographic diffraction coating gain (automatically modulated by view tilt & half-vector alignment for authentic physical foil response) |
| `foil-mode` | `uFoilMode` | `int` | `prism` (`0`) | `prism` / `cosmos` / `gold` / `pbr` | `0`: Rainbow prism diffraction + edge catch; `1`: 2-layer parallax cosmos starlight glitter; `2`: Guilloché etched liquid gold; `3`: Pure PBR studio |
| `tilt-max` | *(CSS 3D)* | `float` | `28` | `10 – 45` (deg) | Maximum hover CSS `rotateX`/`rotateY` tilt angle; dragging orbits freely across full `360°` yaw & `±58°` pitch |
| `spin-mode` | *(JS orbit)* | `string` | `none` | `none` / `float` / `turntable` | `turntable` spins the slab continuously 360° showing front, metallic edge & holographic back; `float` gently sways |
| `back-style` | *(DOM back face)* | `string` | `gemini` | `gemini` / `astrolabe` / `cyber` / `sakura` | Switches built-in embossed holographic card back (`gemini` 4-point Gemini sparkle crest, `astrolabe` gilded compass, `cyber` prism matrix, `sakura` imperial gold Seigaiha) |
| `back-src` | *(DOM back face)* | `string` | Built-in SVG crest | Any image URL | Optional custom card back artwork (overrides `back-style`) |
| `reveal` | `uReveal` | `float` | `1.0` | `0.0 – 1.0` | Morphs seamlessly between flat dead 2D card (`0.0`) and awakened 3D relit holo card (`1.0`). Animated automatically by `playAwakenReveal()` |
| `debug-mode` | `uDebugMode` | `int` | `final` (`0`) | `final` / `albedo` / `depth` / `normal` / `mask` / `quad` / `clay` | Built-in G-Buffer X-Ray & `clay` sculpted silver relight verification view |
| `auto-smooth` | *(CPU pre-pass)* | `bool` | `false` | Attribute flag | Enables fast browser-side Canvas2D anti-tear depth beveling on Q2 when loading raw uncalibrated 2×2 sheets |
| `auto-float` | *(JS spring)* | `bool` | `false` | Attribute flag | Enables gentle figure-8 hover motion when no pointer is active |
| `gyro` | *(DeviceOrientation)* | `bool` | `false` | Attribute flag | Enables mobile gyroscope tilt tracking (call `card.requestGyro()` on a user click for iOS 13+ permission) |

---

## 2. Curated Collector Finish Presets

| Preset | `depth` | `normal-scale` | `light-intensity` | `metallic` | `shadow` | `foil` | `foil-mode` | `light-color` / `rim-color` | Best For |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Secret Rare Armored** | `0.074` | `1.35` | `1.44` | `0.96` | `0.60` | `0.88` | `prism` | `#fff5e0` / `#5cd6ff` | Metallic knights, dragons, carved armor |
| **Volcanic Gilded Foil** | `0.070` | `1.25` | `1.40` | `0.78` | `0.56` | `0.85` | `gold` | `#ffd2a6` / `#ff5533` | Fire dragons, gilded relics, dark gold cards |
| **Vintage Cosmos Holo** | `0.068` | `1.18` | `1.32` | `0.62` | `0.48` | `1.02` | `cosmos` | `#fff5e0` / `#5cd6ff` | Pokémon-style bright creatures, starry skies |
| **Cyber Neon Prism** | `0.072` | `1.32` | `1.42` | `0.88` | `0.55` | `0.96` | `prism` | `#e6f2ff` / `#c06bff` | Cyber samurai, ghost/night scenes, mechs |
| **Museum Physical PBR** | `0.064` | `1.45` | `1.50` | `1.05` | `0.68` | `0.00` | `pbr` | `#ffffff` / `#d8e6ff` | Pure physical relighting without rainbow foil |

---

## 3. Edge-Anti-Tear Height Smoothing Parameters (`scripts/process-gbuffer.mjs`)

| CLI Flag | Default | Purpose | When to Increase / Decrease |
| :--- | :---: | :--- | :--- |
| `--dilate` | `3` (px @ 420w) | Foreground silhouette max-cushion | Increase to `4–5` if thin weapons/horns shrink under extreme tilt; decrease to `1–2` for fine hair |
| `--smooth` | `5` | Joint bilateral spatial radius | Increase to `7–8` if Gemini Nano Banana 3 depth map has painterly grain; decrease to `3` for ultra-crisp hard-surface mecha |
| `--bevel` | `4` | Adaptive Gaussian ramp applied **only** on high-gradient depth cliffs | Increase to `6` if POM shows any rubber-band stretching at `depth > 0.09` |
| `--mask-boost` | `0.14` | Subtle figure-ground plane lift guided by Q4 mask | Increase to `0.20` if subject merges into background; set `0.0` for continuous landscape cards |
| `--detail` | `0.12` | Micro-relief normal fusion from albedo luminance | Increase to `0.20` for fine engraved filigree; set `0.0` if Q3 normal map already has razor-sharp detail |

---

## 4. Troubleshooting Quick Reference

- **Rubber-band stretching along hero outline**: Run `process-gbuffer.mjs` with `--bevel 6 --dilate 4` or lower `depth` from `0.09` to `0.068`.
- **Lighting highlights appear upside-down**: Check `gbuffer_meta.json` → `normalCalibration.corrY`. `process-gbuffer.mjs` automatically detects and flips DirectX-inverted green channels (`corrY < -0.5`).
- **Thin line visible at card edge**: Ensure the raw 2×2 image has no white/black outer margins; `process-gbuffer.mjs` trims borders up to `3%` automatically and the shader guards a `2px` inner texel inset per quadrant.
- **Mobile iOS gyroscope inactive**: Safari requires calling `await document.querySelector('relight-card').requestGyro()` inside a direct user click/tap event handler over HTTPS.
