# banana-relight-card

**Single-Image G-Buffer → Naked-Eye 3D Parallax, Physical Relighting & 360° Holographic Card Engine + Agent Skill**

Turn a single flat 2D character card (or one text prompt) into a physically relit, metallic-specular, holographic 3D collector slab using **Gemini Nano Banana 3** (`gemini-nano-banana-3`) and a **zero-dependency WebGL `<relight-card>` Web Component** — no Three.js, no ComfyUI graph required.

- **Live Preview Studio**: https://potebo.com/skills/banana-relight-card/ (Fullscreen: https://potebo.com/play/banana-relight-card/)
- **Agent Skill Entrypoint**: [`SKILL.md`](./SKILL.md)

---

## Why This Exists

Traditionally, relighting a 2D trading card with true 3D depth required chaining local ComfyUI nodes (Depth Anything + Normal BAE + SAM segmentation + manual alpha cleanup) and shipping a heavy 3D engine.

`banana-relight-card` compresses the entire pipeline into three clean pieces:

1. **One-Shot Gemini Nano Banana 3 2×2 G-Buffer Prompts** ([`references/banana3-gbuffer-prompts.md`](./references/banana3-gbuffer-prompts.md))  
   Generates four pixel-aligned passes in a single `2:3` contact sheet:
   - **Top-Left (Q1)**: RGB Albedo
   - **Top-Right (Q2)**: Metric Depth Map (near = `#FFFFFF`, far = `#080808`)
   - **Bottom-Left (Q3)**: OpenGL Tangent-Space 3D Normal Map (`#8080FF` neutral)
   - **Bottom-Right (Q4)**: Subject & Foil Matte Mask
2. **Auto-Slicer, Edge-NCC Aligner & Edge-Anti-Tear Height Smoother** ([`scripts/process-gbuffer.mjs`](./scripts/process-gbuffer.mjs))  
   Trims accidental grid borders, aligns quadrants via Sobel Edge-NCC, applies foreground silhouette cushion dilation + bilateral filtering + adaptive steep-cliff beveling to eliminate POM rubber-band tearing, auto-calibrates DirectX/OpenGL normal Y-polarity against depth slopes, and supports `--hi-res-albedo` to graft full-resolution original card artwork cleanly onto the G-Buffer.
3. **Zero-Dependency Single-File WebGL `<relight-card>` Component** ([`src/relight-card.js`](./src/relight-card.js))  
   Pure WebGL 1.0 (~200-line GLSL fragment shader, zero external dependencies):
   - **Parallax Occlusion Mapping (POM)**: 32-step raymarch + 6-step binary refinement + mid-depth zero-plane pivot + border taper guard
   - **Physical Relighting**: Cook-Torrance GGX metallic specular + 8-step heightfield soft relief self-shadowing + Fresnel rim + ACES filmic contrast
   - **4 Collector Holographic Finishes**: `prism` (Rainbow Diffraction), `cosmos` (Parallax Starlight Glitter), `gold` (Etched Liquid Gold), `pbr` (Pure Physical Studio)
   - **Full 360° Slab & 4 Collector Card Backs**: Drag-to-orbit `360°` yaw & `±58°` pitch, wide hover tilt, metallic layered slab edge thickness, 4 switchable embossed holographic card backs (`back-style="gemini | astrolabe | cyber | sakura"`, plus `back-src` custom image support), mobile gyroscope (`gyro`), and scripted 2D→3D awakening wave (`playAwakenReveal()`).

---

## Quick Start — Embed `<relight-card>` in 10 Seconds

Drop [`src/relight-card.js`](./src/relight-card.js) into any HTML page (zero bundler, zero Three.js):

```html
<script type="module" src="./src/relight-card.js"></script>

<relight-card
  src="./assets/draco/gbuffer_2x2.png"
  depth="0.074"
  normal-scale="1.35"
  light-intensity="1.44"
  light-color="#fff5e0"
  rim-color="#5cd6ff"
  metallic="0.96"
  shadow="0.60"
  foil="0.88"
  foil-mode="prism"
  tilt-max="28"
  gyro
  style="width: 360px;"
></relight-card>
```

> **Raw 2×2 Sheet Quick-Drop**: Add the `auto-smooth` attribute (`<relight-card src="./raw_2x2.jpg" auto-smooth>`) to run fast browser-side Canvas2D anti-tear depth beveling without invoking Node.

---

## Run the Physical Relight Studio Locally

Serve the repository with any static HTTP server:

```bash
python3 -m http.server 5179
# Open http://127.0.0.1:5179/demo/
```

Studio features:
- **✦ 2D→3D Awakening Reveal**: Holds a dead flat 2D card for 1.5s, then sweeps a glowing scan wave into full POM 3D depth, metallic armor specular, and holographic prism foil.
- **Channel X-Ray & Clay Sculpt Proof**: Switch between `3D 闪卡`, `2D 原图`, `白模打光 (Clay Sculpt)`, `2×2 原表`, `Depth`, `Normal`, and `Mask`.
- **360° Flip & Turntable**: Drag freely to inspect the embossed holographic card back or toggle `翻转卡背` / `360° 自转`.
- **Drag-and-Drop Custom 2×2 Import + One-Click Export**: Drop your own Gemini Nano Banana 3 2×2 image onto the page, tune the lighting rig, and export an inline single-file offline `.html` or tuned `<relight-card>` snippet.

---

## Calibrate Your Own 2×2 G-Buffer Sheet (CLI)

Requires Node.js 20+ and `sharp`:

```bash
npm install
# Mode A: From-scratch 2x2 sheet
node scripts/process-gbuffer.mjs ./raw_sheet_2x2.jpg ./assets/my-card

# Mode B: Upgrading an existing high-res flat card illustration
node scripts/process-gbuffer.mjs ./raw_sheet_2x2.jpg ./assets/my-card \
  --hi-res-albedo ./original_card.png --size 680
```

Outputs `gbuffer_2x2.png`, individual calibrated maps (`albedo.png`, `depth_smooth.png`, `normal.png`, `mask.png`), `_verify_alignment.png`, and `gbuffer_meta.json`.

---

## Install as an Agent Skill

Copy or clone this repository into your workspace or global skills directory:

```bash
# Workspace skill (Antigravity / Claude Code / Codex / OpenClaw compatible)
git clone https://github.com/BlacksoilShi/banana-relight-card.git .agents/skills/banana-relight-card
```

Core skill files:
- [`SKILL.md`](./SKILL.md) — End-to-end agent workflow
- [`references/banana3-gbuffer-prompts.md`](./references/banana3-gbuffer-prompts.md) — Pixel-aligned 2×2 G-Buffer prompt templates (Text→2×2 & Image→2×2)
- [`references/shader-params.md`](./references/shader-params.md) — Complete WebGL shader parameter table, collector finish presets, and troubleshooting guide
- [`scripts/process-gbuffer.mjs`](./scripts/process-gbuffer.mjs) — Automated slicer, Edge-NCC aligner & edge-anti-tear height smoother
- [`src/relight-card.js`](./src/relight-card.js) — Zero-dependency `<relight-card>` Web Component

---

## License

MIT — see [`LICENSE`](./LICENSE).
