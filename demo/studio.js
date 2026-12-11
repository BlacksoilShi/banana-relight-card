import '../src/relight-card.js';

if (new URLSearchParams(location.search).get('embed') === '1') {
  document.body.classList.add('is-embed');
}

const CARDS = [
  {
    id: 'draco',
    name: '炽羽苍龙',
    tag: 'Gemini Nano Banana 3',
    originBadge: 'Gemini Nano Banana 3 原生 2×2',
    metaDesc: 'RGB+Depth+Normal+Mask 一句同步输出 · 边缘防撕裂平滑',
    src: '../assets/draco/gbuffer_2x2.png',
    defaults: {
      depth: 0.074,
      normalScale: 1.35,
      lightPower: 1.44,
      metallic: 0.96,
      shadowStr: 0.60,
      foil: 0.88,
      foilMode: 'prism',
      lightColor: '#fff5e0',
      rimColor: '#5cd6ff',
    },
  },
  {
    id: 'charizard',
    name: '炼狱喷火龙',
    tag: '熔岩纵深',
    originBadge: 'Gemini Nano Banana 3 分层 G-Buffer',
    metaDesc: '火山峡谷多阶纵深 · 边缘防撕裂已校准',
    src: '../assets/charizard/gbuffer_2x2.png',
    defaults: {
      depth: 0.070,
      normalScale: 1.25,
      lightPower: 1.40,
      metallic: 0.72,
      shadowStr: 0.56,
      foil: 0.82,
      foilMode: 'gold',
      lightColor: '#ffd2a6',
      rimColor: '#ff5533',
    },
  },
  {
    id: 'gengar',
    name: '月影耿鬼',
    tag: '暗夜霓虹',
    originBadge: 'Gemini Nano Banana 3 分层 G-Buffer',
    metaDesc: '球体法线立体打光 · 鬼火前景悬浮',
    src: '../assets/gengar/gbuffer_2x2.png',
    defaults: {
      depth: 0.072,
      normalScale: 1.30,
      lightPower: 1.38,
      metallic: 0.78,
      shadowStr: 0.55,
      foil: 0.94,
      foilMode: 'prism',
      lightColor: '#e6f2ff',
      rimColor: '#c06bff',
    },
  },
  {
    id: 'pikachu',
    name: '星穹皮卡丘',
    tag: '星尘碎闪',
    originBadge: 'Gemini Nano Banana 3 分层 G-Buffer',
    metaDesc: '经典宝可梦星尘全息镀膜 · 闪电前景弹出',
    src: '../assets/pikachu/gbuffer_2x2.png',
    defaults: {
      depth: 0.068,
      normalScale: 1.18,
      lightPower: 1.32,
      metallic: 0.62,
      shadowStr: 0.48,
      foil: 1.02,
      foilMode: 'cosmos',
      lightColor: '#fff5e0',
      rimColor: '#5cd6ff',
    },
  },
];

const BANANA_PROMPTS = {
  img2gb: `Using the uploaded reference card illustration, generate a single seamless 2x2 technical G-Buffer contact sheet (aspect ratio 2:3 portrait):

STRICT LAYOUT RULES:
- Exact 2x2 grid splitting the full image into 4 mathematically equal quadrants (each exactly 50% width x 50% height).
- EDGE-TO-EDGE seamless quadrants: ZERO white margins, ZERO outer borders, ZERO dividing lines or black gutters between quadrants, ZERO text labels or watermarks.
- PIXEL-PERFECT ALIGNMENT: All four quadrants must match the exact framing, camera angle, pose, scale, and silhouette of the reference image down to every pixel.

EXACT 4 QUADRANTS:
- TOP-LEFT (RGB Albedo): Faithful pixel-exact copy of the reference artwork.
- TOP-RIGHT (Metric Depth Map): Strictly PURE GRAYSCALE depth map (no color tint). Closest foreground elements = pure bright white (#FFFFFF); main character body/face/armor = bright light gray (#D0D0D0 to #A0A0A0); midground = dark gray (#454545); distant background sky = near black (#080808). Smooth volumetric shading.
- BOTTOM-LEFT (Tangent-Space 3D Normal Map): Classic OpenGL tangent-space RGB normal map (#8080FF flat background, vivid cyan/green/pink/purple directional bevels sculpting every armor ridge, scale, face contour, and weapon bevel). Pure RGB normal encoding only, no baked shadows or albedo color.
- BOTTOM-RIGHT (Subject & Foil Mask): Strictly PURE BLACK-AND-WHITE segmentation mask. Foreground hero & protruding props = crisp pure white (#FFFFFF); distant background = pure jet black (#000000).`,

  txt2gb: `Generate a single seamless 2x2 technical G-Buffer contact sheet (aspect ratio 2:3 portrait) of a collectible fantasy trading card character: [替换为你想要的角色，例如：Astral Valkyrie wearing heavily sculpted dark obsidian-titanium and engraved gold filigree plate armor, holding a crystalline greatsword angled forward toward the camera for dramatic 3D depth, glowing chest gem, dark celestial eclipse sky behind her].

STRICT LAYOUT RULES:
- Exact 2x2 grid splitting the canvas into 4 mathematically equal 50%x50% quadrants.
- EDGE-TO-EDGE seamless quadrants: ZERO margins, ZERO borders, ZERO dividing lines/gutters, ZERO text or labels anywhere.
- PIXEL-PERFECT ALIGNMENT: All 4 quadrants share the exact same camera viewpoint, framing, pose, and silhouette down to every pixel.

EXACT 4 QUADRANTS:
- TOP-LEFT (RGB Albedo): Full-color ultra-detailed collector trading card illustration with sculpted metallic armor plates, crisp bevels, and even studio base illumination.
- TOP-RIGHT (Metric Depth Map): Pure grayscale depth map (near foreground weapon/gauntlet = #FFFFFF, hero armor/face = #C8C8C8, midground = #505050, far sky = #080808). Smooth 3D depth shading, zero color tint.
- BOTTOM-LEFT (Tangent-Space 3D Normal Map): Standard OpenGL tangent-space RGB normal map (#8080FF flat background, crisp cyan/green/pink/violet directional relief on every armor plate, ornament, and facial plane). No albedo color or shadows.
- BOTTOM-RIGHT (Subject & Foil Mask): Crisp pure black-and-white mask (foreground character & weapon = #FFFFFF, distant background = #000000).`,
};

const cardEl = document.getElementById('heroCard');
const cardBar = document.getElementById('cardBar');
const statusPill = document.getElementById('statusPill');
const statusText = document.getElementById('statusText');
const gbufThumbImg = document.getElementById('gbufThumbImg');
const gbufThumbWrap = document.getElementById('gbufThumbWrap');
const cardOriginBadge = document.getElementById('cardOriginBadge');
const cardMetaDesc = document.getElementById('cardMetaDesc');
const ambientBg = document.getElementById('ambientBg');
const lightPad = document.getElementById('lightPad');
const lightOrb = document.getElementById('lightOrb');

const sliders = {
  depth: { el: document.getElementById('slDepth'), out: document.getElementById('valDepth'), fmt: (v) => Number(v).toFixed(3) },
  normalScale: { el: document.getElementById('slNormal'), out: document.getElementById('valNormal'), fmt: (v) => Number(v).toFixed(2) },
  lightPower: { el: document.getElementById('slLight'), out: document.getElementById('valLight'), fmt: (v) => Number(v).toFixed(2) },
  metallic: { el: document.getElementById('slMetal'), out: document.getElementById('valMetal'), fmt: (v) => Number(v).toFixed(2) },
  foil: { el: document.getElementById('slFoil'), out: document.getElementById('valFoil'), fmt: (v) => Number(v).toFixed(2) },
  shadowStr: { el: document.getElementById('slShadow'), out: document.getElementById('valShadow'), fmt: (v) => Number(v).toFixed(2) },
  tiltMax: { el: document.getElementById('slTilt'), out: document.getElementById('valTilt'), fmt: (v) => `${Math.round(Number(v))}°` },
  reveal: { el: document.getElementById('slReveal'), out: document.getElementById('valReveal'), fmt: (v) => `${Math.round(Number(v) * 100)}%` },
};

let activeCard = CARDS[0];
let customDataUrl = null;
let currentState = {
  ...CARDS[0].defaults,
  backStyle: 'gemini',
  tiltMax: 28,
  reveal: 1.0,
  debugMode: 'final',
  lightMode: 'follow',
  spinMode: 'none',
};

let toastTimer = 0;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
}

function updateStatusPill() {
  const labels = {
    final: currentState.reveal < 0.05 ? 'FLAT 2D CARD · 未开启立体打光' : '3D RELIT HOLO · POM 32+6 · GGX PBR',
    albedo: 'Q1 · RGB ALBEDO (FLAT 2D)',
    clay: 'CLAY SCULPT RELIGHT · 纯法线+浮雕阴影验真',
    quad: '2×2 G-BUFFER SHEET · RGB / DEPTH / NORMAL / MASK',
    depth: 'Q2 · ANTI-TEAR METRIC DEPTH MAP',
    normal: 'Q3 · OPENGL TANGENT-SPACE 3D NORMAL',
    mask: 'Q4 · SUBJECT & FOIL MATTE MASK',
  };
  statusText.textContent = labels[currentState.debugMode] || labels.final;
  statusPill.classList.toggle('flat-mode', currentState.debugMode === 'albedo' || currentState.reveal < 0.05);
}

function syncUIAndCard() {
  cardEl.setParams({
    depth: currentState.depth,
    normalScale: currentState.normalScale,
    lightPower: currentState.lightPower,
    metallic: currentState.metallic,
    shadowStr: currentState.shadowStr,
    foil: currentState.foil,
    foilMode: currentState.foilMode,
    backStyle: currentState.backStyle,
    lightColor: currentState.lightColor,
    rimColor: currentState.rimColor,
    tiltMax: currentState.tiltMax,
    reveal: currentState.reveal,
    debugMode: currentState.debugMode,
    spinMode: currentState.spinMode,
  });

  for (const [key, s] of Object.entries(sliders)) {
    s.el.value = currentState[key];
    s.out.textContent = s.fmt(currentState[key]);
  }

  document.querySelectorAll('#foilGrid .foil-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.foil === currentState.foilMode);
  });
  document.querySelectorAll('#backGrid .back-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.back === currentState.backStyle);
  });
  document.querySelectorAll('#debugGroup .dock-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.debug === currentState.debugMode);
  });
  document.querySelectorAll('#lightSwatches .swatch').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.key === currentState.lightColor && btn.dataset.rim === currentState.rimColor);
  });
  document.getElementById('autoFloatBtn').classList.toggle('active', currentState.spinMode === 'float');
  document.getElementById('turntableBtn').classList.toggle('active', currentState.spinMode === 'turntable');

  // Subtle backdrop atmosphere matching rim & key tint
  ambientBg.style.background = `
    radial-gradient(circle at 46% 48%, ${currentState.rimColor}28, transparent 46%),
    radial-gradient(circle at 58% 36%, ${currentState.lightColor}1c, transparent 38%),
    radial-gradient(circle at 50% 100%, rgba(16, 22, 42, 0.92), #05070d 72%)
  `;
  updateStatusPill();
}

function selectCard(card) {
  activeCard = card;
  customDataUrl = null;
  cardEl.stopAwakenReveal();
  cardEl.setParams({ autoSmooth: false });
  cardEl.loadSheet(card.src, { autoSmooth: false });
  gbufThumbImg.src = card.src;
  cardOriginBadge.textContent = card.originBadge;
  cardMetaDesc.textContent = card.metaDesc;

  currentState = {
    ...currentState,
    ...card.defaults,
    reveal: 1.0,
    debugMode: 'final',
  };
  document.querySelectorAll('.card-chip').forEach((c) => c.classList.toggle('active', c.dataset.id === card.id));
  syncUIAndCard();
}

// Build top card switcher
for (const card of CARDS) {
  const btn = document.createElement('button');
  btn.className = `card-chip ${card.id === CARDS[0].id ? 'active' : ''}`;
  btn.dataset.id = card.id;
  btn.innerHTML = `<span>${card.name}</span><span class="chip-tag">${card.tag}</span>`;
  btn.addEventListener('click', () => selectCard(card));
  cardBar.appendChild(btn);
}

// Wire sliders
for (const [key, s] of Object.entries(sliders)) {
  s.el.addEventListener('input', () => {
    cardEl.stopAwakenReveal();
    currentState[key] = Number(s.el.value);
    s.out.textContent = s.fmt(currentState[key]);
    cardEl.setParams({ [key]: currentState[key] });
    if (key === 'reveal') updateStatusPill();
  });
}

// Foil buttons
document.querySelectorAll('#foilGrid .foil-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentState.foilMode = btn.dataset.foil;
    syncUIAndCard();
  });
});

// Debug channel dock
document.querySelectorAll('#debugGroup .dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cardEl.stopAwakenReveal();
    currentState.debugMode = btn.dataset.debug;
    if (currentState.debugMode !== 'albedo' && currentState.reveal < 0.05) {
      currentState.reveal = 1.0;
    }
    syncUIAndCard();
  });
});

// Clicking mini 2x2 thumbnail toggles Quad view
gbufThumbWrap.addEventListener('click', () => {
  currentState.debugMode = currentState.debugMode === 'quad' ? 'final' : 'quad';
  syncUIAndCard();
});

// Spin & Flip Controls (Flip Back / 360° Turntable / Float / Card Back Style Switcher)
const flipBackBtn = document.getElementById('flipBackBtn');
const quickFlipLink = document.getElementById('quickFlipLink');

function syncFlipButtons(showingBack) {
  flipBackBtn.classList.toggle('active', showingBack);
  flipBackBtn.textContent = showingBack ? '翻回正面' : '翻转卡背';
  if (quickFlipLink) quickFlipLink.textContent = showingBack ? '翻回正面' : '翻转看卡背';
}

function toggleFlipBack() {
  cardEl.stopAwakenReveal();
  currentState.spinMode = 'none';
  if (currentState.debugMode === 'albedo' || currentState.debugMode === 'quad') {
    currentState.debugMode = 'final';
  }
  const showingBack = cardEl.flip();
  syncFlipButtons(showingBack);
  syncUIAndCard();
}

flipBackBtn.addEventListener('click', toggleFlipBack);
quickFlipLink?.addEventListener('click', toggleFlipBack);

// Card Back Style Selector — switches style and smoothly flips to back for instant preview!
const BACK_LABELS = {
  gemini: 'Gemini 星芒卡背',
  astrolabe: '鎏金星盘卡背',
  cyber: '赛博棱镜卡背',
  sakura: '绯金和纹卡背',
};
document.querySelectorAll('#backGrid .back-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cardEl.stopAwakenReveal();
    currentState.spinMode = 'none';
    if (currentState.debugMode === 'albedo' || currentState.debugMode === 'quad') {
      currentState.debugMode = 'final';
    }
    currentState.backStyle = btn.dataset.back;
    cardEl.setBackStyle(currentState.backStyle);
    cardEl.showBack();
    syncFlipButtons(true);
    syncUIAndCard();
    showToast(`已切换：${BACK_LABELS[currentState.backStyle] || currentState.backStyle}`);
  });
});

document.getElementById('turntableBtn').addEventListener('click', () => {
  cardEl.stopAwakenReveal();
  currentState.spinMode = currentState.spinMode === 'turntable' ? 'none' : 'turntable';
  if (currentState.spinMode === 'turntable') {
    syncFlipButtons(false);
  }
  syncUIAndCard();
});

document.getElementById('autoFloatBtn').addEventListener('click', () => {
  cardEl.stopAwakenReveal();
  currentState.spinMode = currentState.spinMode === 'float' ? 'none' : 'float';
  syncUIAndCard();
});

cardEl.addEventListener('viewreset', () => {
  syncFlipButtons(false);
  showToast('已复原正面视角');
});

// Viral 2D -> 3D Awakening Sequence!
let viralStatusTimer = 0;
document.getElementById('playViralBtn').addEventListener('click', () => {
  currentState.debugMode = 'final';
  currentState.reveal = 1.0;
  syncUIAndCard();
  statusText.textContent = 'FLAT 2D CARD · 死板平面卡牌 (1.5s 后觉醒)';
  statusPill.classList.add('flat-mode');
  cardEl.playAwakenReveal({ holdFlatMs: 1500, sweepMs: 1150, showcaseTilt: true });
  clearTimeout(viralStatusTimer);
  viralStatusTimer = setTimeout(() => {
    statusText.textContent = '✦ 3D 实体闪卡已觉醒 · POM 裸眼立体 + 金属反光 + 全息流光';
    statusPill.classList.remove('flat-mode');
  }, 1550);
});

// Spotlight Rig Modes & Interactive 2D Orb Pad
let orbitRaf = 0;
function updateOrbVisual(lx, ly) {
  const px = 50 + (lx / 1.8) * 42;
  const py = 50 - (ly / 1.8) * 42;
  lightOrb.style.left = `${Math.max(8, Math.min(92, px))}%`;
  lightOrb.style.top = `${Math.max(8, Math.min(92, py))}%`;
}

function setLightMode(mode) {
  currentState.lightMode = mode;
  document.querySelectorAll('#lightModeGroup .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.lmode === mode));
  cancelAnimationFrame(orbitRaf);

  if (mode === 'follow') {
    cardEl.setLightPosition(0.45, 0.55, 1.25, false);
  } else if (mode === 'orbit') {
    const start = performance.now();
    const spin = (t) => {
      if (currentState.lightMode !== 'orbit') return;
      const a = (t - start) * 0.0018;
      const lx = Math.cos(a) * 1.45;
      const ly = Math.sin(a * 0.85) * 1.25;
      cardEl.setLightPosition(lx, ly, 1.18, true);
      updateOrbVisual(lx, ly);
      orbitRaf = requestAnimationFrame(spin);
    };
    orbitRaf = requestAnimationFrame(spin);
  }
}

document.querySelectorAll('#lightModeGroup .seg-btn').forEach((b) => {
  b.addEventListener('click', () => setLightMode(b.dataset.lmode));
});

let draggingPad = false;
function handlePadPointer(e) {
  const r = lightPad.getBoundingClientRect();
  const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
  const ny = Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1)));
  if (currentState.lightMode !== 'manual') setLightMode('manual');
  cardEl.setLightPosition(nx * 1.75, ny * 1.75, 1.18, true);
  updateOrbVisual(nx * 1.75, ny * 1.75);
}

lightPad.addEventListener('pointerdown', (e) => {
  draggingPad = true;
  lightPad.setPointerCapture(e.pointerId);
  handlePadPointer(e);
});
lightPad.addEventListener('pointermove', (e) => { if (draggingPad) handlePadPointer(e); });
lightPad.addEventListener('pointerup', () => { draggingPad = false; });

// Light Color Swatches
document.querySelectorAll('#lightSwatches .swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentState.lightColor = btn.dataset.key;
    currentState.rimColor = btn.dataset.rim;
    syncUIAndCard();
  });
});

// Inspector collapse
document.getElementById('toggleInspector').addEventListener('click', (e) => {
  const ins = document.getElementById('inspector');
  ins.classList.toggle('collapsed');
  e.currentTarget.textContent = ins.classList.contains('collapsed') ? '▸' : '▾';
});

// Gyroscope button
document.getElementById('gyroBtn').addEventListener('click', async () => {
  try {
    const ok = await cardEl.requestGyro();
    showToast(ok ? '已开启陀螺仪倾斜联动' : '设备未授予陀螺仪权限');
  } catch {
    showToast('当前浏览器不支持陀螺仪，请用鼠标体验');
  }
});

// Reset button
document.getElementById('resetBtn').addEventListener('click', () => {
  currentState = { ...currentState, ...activeCard.defaults, backStyle: 'gemini', tiltMax: 28, reveal: 1.0, debugMode: 'final', spinMode: 'none' };
  cardEl.resetView();
  syncFlipButtons(false);
  setLightMode('follow');
  syncUIAndCard();
  showToast('已恢复默认视角与打光参数');
});

// Custom 2x2 Sheet Upload (File Picker & Drag-and-Drop) with automatic Browser Edge-Anti-Tear Smoothing
async function handleUploadedSheet(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('请上传 PNG / JPG / WebP 格式的 2×2 G-Buffer 图像');
    return;
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  customDataUrl = dataUrl;
  await cardEl.loadSheet(dataUrl, { autoSmooth: true });
  gbufThumbImg.src = dataUrl;
  cardOriginBadge.textContent = `自定义 2×2 · ${file.name.slice(0, 18)}`;
  cardMetaDesc.textContent = '已自动执行浏览器端边缘防撕裂高度平滑';
  document.querySelectorAll('.card-chip').forEach((c) => c.classList.remove('active'));
  currentState.debugMode = 'final';
  currentState.reveal = 1.0;
  syncUIAndCard();
  showToast('自定义 2×2 G-Buffer 已加载并完成防撕裂平滑');
}

document.getElementById('fileInput').addEventListener('change', (e) => {
  if (e.target.files?.[0]) handleUploadedSheet(e.target.files[0]);
});

const dropOverlay = document.getElementById('dropOverlay');
let dragCounter = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  dropOverlay.classList.remove('hidden');
});
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('dragleave', (e) => {
  e.preventDefault();
  dragCounter = Math.max(0, dragCounter - 1);
  if (dragCounter === 0) dropOverlay.classList.add('hidden');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.classList.add('hidden');
  const file = e.dataTransfer?.files?.[0];
  if (file) handleUploadedSheet(file);
});

// Modals close handler
document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.add('hidden'));
});
document.querySelectorAll('.modal-backdrop').forEach((bg) => {
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.add('hidden'); });
});

// Prompt Modal
let activePromptTab = 'img2gb';
function renderPromptTab() {
  document.getElementById('promptText').textContent = BANANA_PROMPTS[activePromptTab];
  document.getElementById('promptLabel').textContent =
    activePromptTab === 'img2gb'
      ? '上传你的平面角色卡牌，配以下咒语发送给 Gemini Nano Banana 3 (2:3 竖图)'
      : '无需原图，直接发送给 Gemini Nano Banana 3 一步生成 2×2 闪卡 G-Buffer (2:3 竖图)';
  document.querySelectorAll('#promptTabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.ptab === activePromptTab));
}

document.getElementById('openPromptBtn').addEventListener('click', () => {
  renderPromptTab();
  document.getElementById('promptModal').classList.remove('hidden');
});
document.querySelectorAll('#promptTabs .tab-btn').forEach((b) => {
  b.addEventListener('click', () => {
    activePromptTab = b.dataset.ptab;
    renderPromptTab();
  });
});
document.getElementById('copyPromptBtn').addEventListener('click', async () => {
  await navigator.clipboard.writeText(BANANA_PROMPTS[activePromptTab]);
  showToast('已复制 Gemini Nano Banana 3 像素对齐 G-Buffer 咒语');
});

// One-Click Export <relight-card>
function buildSnippet(srcUrl) {
  return `<!-- 1. 引入零依赖单文件 WebGL 组件 (无 Three.js，支持 360° 翻转与全息卡背) -->
<script type="module" src="./relight-card.js"></script>

<!-- 2. 一行代码挂载 3D 视差物理打光闪卡 -->
<relight-card
  src="${srcUrl}"
  depth="${currentState.depth.toFixed(3)}"
  normal-scale="${currentState.normalScale.toFixed(2)}"
  light-intensity="${currentState.lightPower.toFixed(2)}"
  light-color="${currentState.lightColor}"
  rim-color="${currentState.rimColor}"
  metallic="${currentState.metallic.toFixed(2)}"
  shadow="${currentState.shadowStr.toFixed(2)}"
  foil="${currentState.foil.toFixed(2)}"
  foil-mode="${currentState.foilMode}"
  back-style="${currentState.backStyle}"
  tilt-max="${Math.round(currentState.tiltMax)}"
  gyro
  style="width: 360px;"
></relight-card>`;
}

document.getElementById('exportBtn').addEventListener('click', () => {
  const displaySrc = customDataUrl ? './your_gbuffer_2x2.png' : `./assets/${activeCard.id}/gbuffer_2x2.png`;
  document.getElementById('exportSnippet').textContent = buildSnippet(displaySrc);
  document.getElementById('exportModal').classList.remove('hidden');
});

document.getElementById('copySnippetBtn').addEventListener('click', async () => {
  await navigator.clipboard.writeText(document.getElementById('exportSnippet').textContent);
  showToast('已复制 <relight-card> 嵌入代码');
});

function triggerDownload(filename, content, mime = 'text/html;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function imageUrlToDataUrl(url) {
  if (url.startsWith('data:')) return url;
  const resp = await fetch(url);
  const blob = await resp.blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

document.getElementById('downloadComponentBtn').addEventListener('click', async () => {
  const jsSource = await (await fetch('../src/relight-card.js')).text();
  triggerDownload('relight-card.js', jsSource, 'text/javascript;charset=utf-8');
  showToast('已下载零依赖 relight-card.js 组件');
});

document.getElementById('downloadStandaloneBtn').addEventListener('click', async () => {
  showToast('正在打包单文件离线闪卡 HTML...');
  const [jsSource, sheetDataUrl] = await Promise.all([
    fetch('../src/relight-card.js').then((r) => r.text()),
    imageUrlToDataUrl(customDataUrl || activeCard.src),
  ]);
  const safeJs = jsSource.replace(/<\/script>/gi, '<\\/script>');
  const standaloneHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${activeCard.name} · Relight 3D Holo Card</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at 50% 45%, ${currentState.rimColor}22, #05070e 65%);
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      color: #e6f0ff;
      padding: 24px;
    }
    .wrap { display: flex; flex-direction: column; align-items: center; gap: 18px; }
    relight-card { width: min(380px, 88vw); }
    .bar { display: flex; gap: 10px; }
    button {
      padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(255,255,255,0.08); color: #fff; font-size: 12.5px; cursor: pointer;
    }
    button:hover { background: rgba(99,216,255,0.22); }
  </style>
</head>
<body>
  <div class="wrap">
    <relight-card
      id="card"
      src="${sheetDataUrl}"
      depth="${currentState.depth.toFixed(3)}"
      normal-scale="${currentState.normalScale.toFixed(2)}"
      light-intensity="${currentState.lightPower.toFixed(2)}"
      light-color="${currentState.lightColor}"
      rim-color="${currentState.rimColor}"
      metallic="${currentState.metallic.toFixed(2)}"
      shadow="${currentState.shadowStr.toFixed(2)}"
      foil="${currentState.foil.toFixed(2)}"
      foil-mode="${currentState.foilMode}"
      back-style="${currentState.backStyle}"
      tilt-max="${Math.round(currentState.tiltMax)}"
      gyro
    ></relight-card>
    <div class="bar">
      <button onclick="document.getElementById('card').playAwakenReveal()">✦ 重播 2D→3D 觉醒</button>
      <button onclick="document.getElementById('card').flip()">↻ 翻转卡背</button>
      <button onclick="const c=document.getElementById('card'); c.cycleBackStyle(); c.showBack();">❖ 切换卡背</button>
      <button onclick="const c=document.getElementById('card'); c.setParams({spinMode: c.getAttribute('data-spin')==='1'?'none':'turntable'}); c.setAttribute('data-spin', c.getAttribute('data-spin')==='1'?'0':'1');">360° 自转</button>
      <button onclick="document.getElementById('card').requestGyro()">📱 陀螺仪</button>
    </div>
  </div>
  <script type="module">
${safeJs}
  </script>
</body>
</html>`;
  triggerDownload(`relight-card-${activeCard.id}.html`, standaloneHtml);
  showToast(`已导出单文件独立闪卡 relight-card-${activeCard.id}.html`);
});

// Initialize default card
syncUIAndCard();
