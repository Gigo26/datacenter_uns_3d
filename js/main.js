import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAM_PRESETS } from './data.js';
import { createMaterials } from './materials.js';
import { buildArchitecture } from './building.js';
import { buildRacks } from './racks.js';
import { buildCooling } from './cooling.js';
import { buildSystems } from './systems.js';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const THEME_LIGHT_BG = 0xe8eef5;
const THEME_DARK_BG = 0x0b1120;
scene.background = new THREE.Color(THEME_LIGHT_BG);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(...CAM_PRESETS.general.pos);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'fixed';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.left = '0px';
labelRenderer.domElement.style.pointerEvents = 'none';
labelRenderer.domElement.style.zIndex = '10';
document.body.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.target.set(...CAM_PRESETS.general.target);

// Iluminación de estudio arquitectónico
scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.9));

const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
dirLight.position.set(14, 22, 12);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.left = -16;
dirLight.shadow.camera.right = 18;
dirLight.shadow.camera.top = 14;
dirLight.shadow.camera.bottom = -14;
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 55;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
fillLight.position.set(-14, 10, -10);
scene.add(fillLight);

const gridLight = new THREE.GridHelper(36, 36, 0x94a3b8, 0xcbd5e1);
gridLight.position.y = -0.205;
scene.add(gridLight);

const layers = {
  walls: new THREE.Group(),
  racks: new THREE.Group(),
  cooling: new THREE.Group(),
  cac: new THREE.Group(),
  airflow: new THREE.Group(),
  power: new THREE.Group(),
  systems: new THREE.Group(),
  cabling: new THREE.Group(),
  labels: new THREE.Group(),
  dims: new THREE.Group(),
  security: new THREE.Group(),
};
Object.values(layers).forEach((g) => scene.add(g));

const interactiveObjects = [];
function registerClickable(mesh, info) {
  mesh.userData.info = info;
  interactiveObjects.push(mesh);
}

const mats = createMaterials();
const { setWallMode } = buildArchitecture(scene, mats, layers, registerClickable);
setWallMode('cut');

const { updateLEDs } = buildRacks(scene, mats, layers, registerClickable);
const { updateCooling, toggleCACDoors, setCACDoorsInstant } = buildCooling(scene, mats, layers, registerClickable);
const { updateSystems } = buildSystems(scene, mats, layers, registerClickable);

// Visibilidad inteligente de etiquetas y cotas según la vista enfocada
function applyViewLabelFilter(presetKey) {
  const isOverview = presetKey === 'general' || presetKey === 'top';
  const dimsChecked = document.getElementById('lyr-dims')?.checked ?? true;
  const labelsChecked = document.getElementById('lyr-labels')?.checked ?? true;

  layers.dims.visible = isOverview && dimsChecked;
  layers.labels.visible = labelsChecked;

  const targetZone = presetKey === 'exterior' ? 'patio' : presetKey;
  layers.labels.children.forEach((lbl) => {
    lbl.visible = isOverview || lbl.userData.zoneId === targetZone;
  });
}

// Transición suave de cámara (~0.7s cubic-out)
let camAnim = null;
function flyTo(presetKey, instant = false) {
  const p = CAM_PRESETS[presetKey];
  if (!p) return;
  document.querySelectorAll('.cam-btn[data-cam]').forEach((b) => {
    b.classList.toggle('active', b.dataset.cam === presetKey);
  });
  applyViewLabelFilter(presetKey);
  if (instant) {
    camera.position.set(...p.pos);
    controls.target.set(...p.target);
    controls.update();
    return;
  }
  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...p.pos),
    startTgt: controls.target.clone(),
    endTgt: new THREE.Vector3(...p.target),
    t0: performance.now(),
    dur: 700,
  };
}

document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => { stopTour(); flyTo(btn.dataset.cam); });
});

// Recorrido Guiado Interactivo (~35 segundos)
const TOUR_STEPS = [
  { cam: 'general',    title: '1. Vista General — Opción B (180 m² + Patio)', desc: 'Edificación exenta de 1 nivel · Muros RF-120 · 7 ambientes + Patio Técnico · Rated-2' },
  { cam: 'top',        title: '2. Planta Arquitectónica (Correspondencia P-01)', desc: 'Sala Blanca 60 m² · Eléctrico 30 m² · Staging 20 m² · Mecánico 20 m² · NOC 18 m² · Mantrap 17 m² · ER 15 m²' },
  { cam: 'whitespace', title: '3. Sala Blanca (60 m²) — Racks 42U y CAC 22 °C', desc: '10 Racks A1–B5 · 12.66 kW · 3× InRow DX 5 TR (N+1) · Puertas CAC abiertas · Flujo térmico segregado', openCac: true },
  { cam: 'electrical', title: '4. Cuarto Eléctrico 2N (30 m²)', desc: '2× UPS On-Line 20 kVA (Rama A/B) · Bancos 384 VDC (30 min) · Tableros 2N y ATS < 15 s' },
  { cam: 'noc',        title: '5. Sala NOC / SOC 24×7 (18 m²)', desc: 'Videowall Zabbix 7.0.32 LTS (E-07), DCIM PUE 1.50, SIEM Wazuh, UrBackup y PoC E-08' },
  { cam: 'exterior',   title: '6. Patio Técnico Exterior (72 m²)', desc: 'Grupo Electrógeno 50 kVA · 3× Condensadoras Gold Fin C5-M (WUE 0.00) · Cerco + CCTV' },
];
let tourTimer = null;
let tourIdx = 0;
const btnTour = document.getElementById('btn-tour');
const tourBanner = document.getElementById('tour-banner');

function stopTour() {
  if (tourTimer) { clearTimeout(tourTimer); tourTimer = null; }
  if (btnTour) { btnTour.textContent = '▶ Recorrido Guiado'; btnTour.classList.remove('active'); }
  if (tourBanner) tourBanner.style.display = 'none';
}

function runTourStep() {
  if (tourIdx >= TOUR_STEPS.length) {
    stopTour();
    return;
  }
  const st = TOUR_STEPS[tourIdx];
  flyTo(st.cam);
  if (st.openCac) {
    toggleCACDoors(true);
    const bCac = document.getElementById('btn-cac-doors');
    if (bCac) bCac.textContent = '↔ Cerrar Puertas CAC';
  }
  document.getElementById('tour-step-title').textContent = st.title;
  document.getElementById('tour-step-desc').textContent = st.desc;
  tourBanner.style.display = 'block';
  tourIdx++;
  tourTimer = setTimeout(runTourStep, 5800);
}

if (btnTour) {
  btnTour.addEventListener('click', () => {
    if (tourTimer) {
      stopTour();
    } else {
      tourIdx = 0;
      btnTour.textContent = '⏹ Detener';
      btnTour.classList.add('active');
      runTourStep();
    }
  });
}

// Pausar automáticamente si el usuario mueve la cámara manualmente
controls.addEventListener('start', () => {
  if (tourTimer) stopTour();
});

// Botón Captura PNG limpia
const btnSnap = document.getElementById('btn-snap');
if (btnSnap) {
  btnSnap.addEventListener('click', () => {
    renderer.render(scene, camera);
    const link = document.createElement('a');
    link.download = 'Centro_Datos_UNS_3D.png';
    link.href = renderer.domElement.toDataURL('image/png');
    link.click();
  });
}

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    setWallMode(btn.dataset.wall);
  });
});

// Toggles de capas
const bindToggle = (id, grp) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', (e) => { grp.visible = e.target.checked; });
};
bindToggle('lyr-racks', layers.racks);
bindToggle('lyr-cooling', layers.cooling);
bindToggle('lyr-cac', layers.cac);
bindToggle('lyr-airflow', layers.airflow);
bindToggle('lyr-power', layers.power);
bindToggle('lyr-systems', layers.systems);

const btnCacDoors = document.getElementById('btn-cac-doors');
if (btnCacDoors) {
  btnCacDoors.addEventListener('click', () => {
    const isOpen = toggleCACDoors();
    btnCacDoors.textContent = isOpen ? '↔ Cerrar Puertas CAC' : '↔ Abrir Puertas CAC';
  });
}
bindToggle('lyr-cabling', layers.cabling);
bindToggle('lyr-labels', layers.labels);
bindToggle('lyr-dims', layers.dims);
bindToggle('lyr-security', layers.security);

// Tema Claro / Nocturno SOC
let isDark = false;
const btnTheme = document.getElementById('btn-theme');
btnTheme.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('theme-dark', isDark);
  document.body.classList.toggle('theme-light', !isDark);
  scene.background.setHex(isDark ? THEME_DARK_BG : THEME_LIGHT_BG);
  btnTheme.textContent = isDark ? '☀️ Modo Claro' : '🌙 Modo SOC';
});

const controlsPanel = document.getElementById('controls-panel');
const btnCollapse = document.getElementById('btn-collapse');
btnCollapse.addEventListener('click', () => {
  const collapsed = controlsPanel.classList.toggle('collapsed');
  btnCollapse.textContent = collapsed ? '▸' : '▾';
});

// Raycasting Inspector + resaltado de rack seleccionado
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const inspPanel = document.getElementById('inspector-panel');
let activeHighlight = null;

document.getElementById('close-insp').onclick = () => {
  inspPanel.style.display = 'none';
  if (activeHighlight) { activeHighlight.visible = false; activeHighlight = null; }
};

window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.hud-panel')) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, false);
  if (hits.length > 0) {
    const info = hits[0].object.userData.info;
    if (!info) return;

    if (activeHighlight) { activeHighlight.visible = false; activeHighlight = null; }
    if (info.highlightMesh) {
      info.highlightMesh.visible = true;
      activeHighlight = info.highlightMesh;
    }

    const badge = document.getElementById('insp-badge');
    badge.textContent = info.level;
    badge.style.background = info.badgeColor;
    document.getElementById('insp-title').textContent = info.name;

    if (info.kind === 'rack') {
      const listHtml = info.equipment.map((eq) => `<li>${eq}</li>`).join('');
      document.getElementById('inspector-body').innerHTML =
        `<div class="kv"><span class="k">Ocupación:</span> ${info.uUsed}</div>` +
        `<div class="kv"><span class="k">Potencia Proyectada:</span> ${info.powerW}</div>` +
        `<div class="kv"><span class="k">Alimentación:</span> 2N (PDU Rama A Azul + PDU Rama B Roja)</div>` +
        `<div class="kv"><span class="k">Equipos Instalados (P-03):</span><ul class="eq-list">${listHtml}</ul></div>`;
    } else if (info.kind === 'cooling') {
      const listHtml = info.specs.map((s) => `<li>${s}</li>`).join('');
      document.getElementById('inspector-body').innerHTML =
        `<div class="kv"><span class="k">Especificaciones Técnicas (P-02 / P-12):</span><ul class="eq-list">${listHtml}</ul></div>`;
    } else {
      document.getElementById('inspector-body').innerHTML =
        `<div class="kv"><span class="k">Dimensiones / Área:</span> ${info.area}</div>` +
        `<div class="kv"><span class="k">Descripción (P-01):</span> ${info.desc}</div>`;
    }
    inspPanel.style.display = 'block';
  }
});

// Parámetros URL (?cam=...&hud=0&cac=open)
const urlParams = new URLSearchParams(window.location.search);
const camParam = urlParams.get('cam');
if (camParam && CAM_PRESETS[camParam]) {
  flyTo(camParam, true);
} else {
  applyViewLabelFilter('general');
}
if (urlParams.get('cac') === 'open') {
  setCACDoorsInstant(true);
}
if (urlParams.get('hud') === '0') {
  document.querySelectorAll('.hud-panel').forEach((el) => { el.style.display = 'none'; });
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) * 0.001, 0.1);
  lastTime = now;
  if (camAnim) {
    const elapsed = Math.min((now - camAnim.t0) / camAnim.dur, 1);
    const ease = 1 - Math.pow(1 - elapsed, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTgt, camAnim.endTgt, ease);
    if (elapsed >= 1) camAnim = null;
  }
  updateLEDs(now);
  updateCooling(now, dt);
  updateSystems(dt);
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
requestAnimationFrame(animate);
