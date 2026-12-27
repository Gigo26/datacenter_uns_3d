import * as THREE from 'three';
import { BUILDING_DIMS, INROW_SLOTS } from './data.js';

const FLOOR_Y = BUILDING_DIMS.raisedFloorHeight; // 0.50 m
const UNIT_W = 0.30;
const UNIT_D = 1.20;
const UNIT_H = 2.10;

function makeInRowFrontTexture(id, isStandby) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Fondo metálico grafito con marco cian técnico
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 1024);
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 1014);

  // Panel superior con pantalla LCD iluminada
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(22, 24, 212, 130);
  ctx.fillStyle = isStandby ? '#1e3a8a' : '#064e3b';
  ctx.fillRect(32, 34, 192, 110);
  ctx.strokeStyle = isStandby ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 34, 192, 110);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(id, 128, 68);
  ctx.fillStyle = isStandby ? '#fbbf24' : '#34d399';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(isStandby ? 'STANDBY N+1' : '22.0°C | 45%HR', 128, 106);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '14px monospace';
  ctx.fillText(isStandby ? 'DX 5 TR · LISTO' : 'EC FAN · ACTIVA', 128, 132);

  // 3 módulos de ventiladores EC detrás de rejilla perforada
  for (let m = 0; m < 3; m++) {
    const y0 = 180 + m * 270;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, y0, 208, 248);
    // Silueta de rotor y paletas del ventilador EC
    const cy = y0 + 124;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(128, cy, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(128, cy, 24, 0, Math.PI * 2); ctx.fill();
    for (let b = 0; b < 6; b++) {
      const ang = (b * Math.PI) / 3;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(ang) * 22, cy + Math.sin(ang) * 22);
      ctx.lineTo(128 + Math.cos(ang + 0.3) * 80, cy + Math.sin(ang + 0.3) * 80);
      ctx.stroke();
    }
    // Rejilla frontal microperforada
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    for (let gy = y0 + 8; gy < y0 + 244; gy += 10) {
      ctx.beginPath(); ctx.moveTo(26, gy); ctx.lineTo(230, gy); ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDoorBandTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(6, 182, 212, 0.72)';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PASILLO FRÍO CONFINADO · 22.0 °C', 256, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCooling(scene, mats, layers, registerClickable) {
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
  const cyanAccentMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.4, roughness: 0.3 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.25 });
  const pipeInsulMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
  const polyMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd, transparent: true, opacity: 0.28, roughness: 0.15, metalness: 0.05, side: THREE.DoubleSide
  });
  const doorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.05
  });
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff, emissive: 0xe0f2fe, emissiveIntensity: 1.4
  });
  const sensorGreenMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.5
  });

  function addBox(w, h, d, mat, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addPipe(p1, p2, radius, mat, parent) {
    const v1 = new THREE.Vector3(...p1);
    const v2 = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(v2, v1);
    const len = dir.length();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    cyl.position.copy(v1).addScaledVector(dir, 0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(cyl);
    return cyl;
  }

  // ===========================================================================
  // 1. TRES UNIDADES DE PRECISIÓN InRow DX 5 TR (N+1)
  // ===========================================================================
  INROW_SLOTS.forEach((slot) => {
    const isStandby = slot.id === 'InRow-3';
    const grp = new THREE.Group();
    grp.position.set(slot.x, FLOOR_Y, slot.z);
    grp.rotation.y = slot.row === 'A' ? 0 : Math.PI;

    const frontTex = makeInRowFrontTexture(slot.id, isStandby);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.35, metalness: 0.35 });
    const rearMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 });
    const bodyMats = [chassisMat, chassisMat, chassisMat, chassisMat, frontMat, rearMat];

    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(UNIT_W, UNIT_H, UNIT_D), bodyMats);
    bodyMesh.position.set(0, UNIT_H / 2, 0);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    grp.add(bodyMesh);

    // Molduras cian laterales y superior para identificación inmediata
    addBox(UNIT_W + 0.01, 0.04, UNIT_D + 0.01, cyanAccentMat, 0, UNIT_H - 0.02, 0, grp);
    addBox(0.02, UNIT_H, 0.02, cyanAccentMat, -UNIT_W / 2, UNIT_H / 2, UNIT_D / 2, grp);
    addBox(0.02, UNIT_H, 0.02, cyanAccentMat, UNIT_W / 2, UNIT_H / 2, UNIT_D / 2, grp);

    // Colector superior y dos tuberías frigoríficas aisladas (R410A) encaminadas ordenadamente
    // desde cada InRow hacia el Cuarto Mecánico (X=3.1..7.5, Z=1.0..6.0) y conectadas a las 3 condensadoras exteriores
    const pipeTopY = FLOOR_Y + UNIT_H + 0.42;
    const rearWorldZ = slot.row === 'A' ? slot.z - 0.45 : slot.z + 0.45;
    const collectorX = 2.15; // Colector vertical interno junto al muro este de Sala Blanca (sin invadir Cuarto Eléctrico)
    // 1) Subida vertical desde la unidad InRow
    addPipe([slot.x - 0.05, FLOOR_Y + UNIT_H, rearWorldZ], [slot.x - 0.05, pipeTopY, rearWorldZ], 0.022, copperMat, layers.cooling);
    addPipe([slot.x + 0.05, FLOOR_Y + UNIT_H, rearWorldZ], [slot.x + 0.05, pipeTopY, rearWorldZ], 0.026, pipeInsulMat, layers.cooling);
    // 2) Tramo horizontal hasta colector en X = 2.15
    addPipe([slot.x - 0.05, pipeTopY, rearWorldZ], [collectorX, pipeTopY, rearWorldZ], 0.022, copperMat, layers.cooling);
    addPipe([slot.x + 0.05, pipeTopY + 0.06, rearWorldZ], [collectorX + 0.06, pipeTopY + 0.06, rearWorldZ], 0.026, pipeInsulMat, layers.cooling);

    // Contorno de selección
    const hl = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(UNIT_W + 0.03, UNIT_H + 0.03, UNIT_D + 0.03)),
      new THREE.LineBasicMaterial({ color: 0x06b6d4 })
    );
    hl.position.set(0, UNIT_H / 2, 0);
    hl.visible = false;
    grp.add(hl);

    const info = {
      kind: 'cooling',
      name: `${slot.id} — Climatización InRow DX (5 TR)`,
      level: isStandby ? 'Fila B · RESERVA ACTIVA N+1' : 'Fila A · UNIDAD ACTIVA',
      badgeColor: '#0891b2',
      specs: [
        'Capacidad unitaria: 5 TR (17.5 kW térmicos) · Esquema N+1 (3× 5 TR = 15 TR instalados)',
        'Caudal modulado: 2,425.9 CFM mediante ventiladores electrónicos EC de velocidad variable',
        'Carga térmica removida: 52,398.8 BTU/h (4.37 TR) · Margen diseño +25 %',
        'Condensación seca por aire (WUE = 0.00 L/kWh) · Recubrimiento anticorrosivo Gold Fin C5-M',
        'Consigna ASHRAE TC 9.9 Clase A1: 22.0 °C ± 1 °C | 40–55 % HR',
      ],
      highlightMesh: hl,
    };
    grp.traverse((ch) => { if (ch.isMesh) registerClickable(ch, info); });
    layers.cooling.add(grp);
  });

  // Troncal frigorífica limpia: Colector X=2.15 -> Cuarto Mecánico (Z=1.80) -> corre por pared interna hasta Z=-0.35 -> sale por muro este (X=7.5) a Y=0.85 m directo detrás de las 3 condensadoras (sin cruzar el Grupo Electrógeno en Z=+2.8)
  const mainPipeY = FLOOR_Y + UNIT_H + 0.42;
  addPipe([2.15, mainPipeY, -4.65], [2.15, mainPipeY, 1.80], 0.028, copperMat, layers.cooling);
  addPipe([2.21, mainPipeY + 0.06, -4.65], [2.21, mainPipeY + 0.06, 1.86], 0.032, pipeInsulMat, layers.cooling);
  addPipe([2.15, mainPipeY, 1.80], [2.15, 0.85, 1.80], 0.028, copperMat, layers.cooling);
  addPipe([2.21, mainPipeY + 0.06, 1.86], [2.21, 0.91, 1.86], 0.032, pipeInsulMat, layers.cooling);
  // Cruce interior hacia muro este (X=7.25) y desvío hacia norte (Z=-0.35) lejos del generador
  addPipe([2.15, 0.85, 1.80], [7.25, 0.85, 1.80], 0.028, copperMat, layers.cooling);
  addPipe([2.21, 0.91, 1.86], [7.25, 0.91, 1.86], 0.032, pipeInsulMat, layers.cooling);
  addPipe([7.25, 0.85, 1.80], [7.25, 0.85, -0.35], 0.028, copperMat, layers.cooling);
  addPipe([7.25, 0.91, 1.86], [7.25, 0.91, -0.35], 0.032, pipeInsulMat, layers.cooling);
  // Salida exterior al Patio Técnico detrás de las 3 condensadoras (X = 9.45, Z = -0.35 -> -4.05)
  addPipe([7.25, 0.85, -0.35], [9.45, 0.85, -0.35], 0.028, copperMat, layers.cooling);
  addPipe([7.25, 0.91, -0.35], [9.45, 0.91, -0.35], 0.032, pipeInsulMat, layers.cooling);
  addPipe([9.45, 0.85, -0.35], [9.45, 0.55, -4.05], 0.028, copperMat, layers.cooling);
  addPipe([9.45, 0.91, -0.35], [9.45, 0.61, -4.05], 0.032, pipeInsulMat, layers.cooling);
  [-4.05, -2.60, -1.15].forEach((cz) => {
    addPipe([9.45, 0.55, cz], [9.95, 0.55, cz], 0.022, copperMat, layers.cooling);
    addPipe([9.45, 0.61, cz + 0.08], [9.95, 0.61, cz + 0.08], 0.026, pipeInsulMat, layers.cooling);
  });

  // ===========================================================================
  // 2. CONFINAMIENTO DE PASILLO FRÍO (CAC: X ∈ [-4.36, -0.64], Z ∈ [-3.60, -2.40])
  // ===========================================================================
  const cacGroup = new THREE.Group();
  const cacLen = 3.72;
  const cacW = 1.20;
  const cacCX = -2.50;
  const cacCZ = -3.00;
  const cacTopY = FLOOR_Y + UNIT_H; // 2.60 m

  // Techo de policarbonato translúcido + marco de aluminio + travesaños fusible térmico NFPA 75/2001
  addBox(cacLen, 0.04, 0.05, mats.aluminum, cacCX, cacTopY, -3.58, cacGroup);
  addBox(cacLen, 0.04, 0.05, mats.aluminum, cacCX, cacTopY, -2.42, cacGroup);
  for (let i = 0; i <= 6; i++) {
    const bx = -4.36 + (i * cacLen) / 6;
    addBox(0.04, 0.045, cacW, mats.aluminum, bx, cacTopY, cacCZ, cacGroup);
  }
  const roofPanel = addBox(cacLen - 0.06, 0.015, cacW - 0.08, polyMat, cacCX, cacTopY, cacCZ, cacGroup);
  // Tira LED interior blanca-fría
  addBox(cacLen - 0.2, 0.015, 0.04, ledStripMat, cacCX, cacTopY - 0.025, cacCZ, cacGroup);

  // Puertas corredizas dobles de vidrio templado en ambos extremos (X = -4.36 y X = -0.64)
  const slidingDoors = [];
  const bandTex = makeDoorBandTexture();
  const bandMat = new THREE.MeshStandardMaterial({ map: bandTex, transparent: true, opacity: 0.92 });

  [-4.36, -0.64].forEach((endX) => {
    // Riel superior corredizo y postes laterales
    addBox(0.07, 0.08, cacW + 0.12, mats.aluminum, endX, cacTopY + 0.02, cacCZ, cacGroup);
    addBox(0.05, UNIT_H, 0.05, mats.aluminum, endX, FLOOR_Y + UNIT_H / 2, -3.58, cacGroup);
    addBox(0.05, UNIT_H, 0.05, mats.aluminum, endX, FLOOR_Y + UNIT_H / 2, -2.42, cacGroup);

    // Dos hojas corredizas (izquierda z=-3.29, derecha z=-2.71)
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Group();
      const closedZ = cacCZ + side * 0.295;
      const openZ = cacCZ + side * 0.74;
      leaf.position.set(endX, FLOOR_Y, closedZ);
      addBox(0.024, UNIT_H - 0.06, 0.56, doorGlassMat, 0, UNIT_H / 2, 0, leaf);
      // Marco delgado de la hoja
      addBox(0.03, 0.04, 0.58, mats.aluminum, 0, 0.04, 0, leaf);
      addBox(0.03, 0.04, 0.58, mats.aluminum, 0, UNIT_H - 0.04, 0, leaf);
      // Franja de seguridad cian translúcida
      addBox(0.03, 0.14, 0.54, bandMat, 0, 1.25, 0, leaf);
      // Manija vertical de acero inoxidable
      addBox(0.04, 0.28, 0.02, mats.aluminum, 0, 1.05, -side * 0.22, leaf);
      cacGroup.add(leaf);
      slidingDoors.push({ leaf, closedZ, openZ });
    });

    // Sensores T°/HR Modbus TCP en 3 alturas (inferior, medio, superior) según P-02/P-12
    [0.85, 1.55, 2.25].forEach((sy) => {
      addBox(0.05, 0.07, 0.04, mats.darkMetal, endX, sy, -3.53, cacGroup);
      addBox(0.015, 0.015, 0.015, sensorGreenMat, endX, sy, -3.50, cacGroup);
    });
  });

  const cacHl = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(cacLen + 0.06, UNIT_H + 0.06, cacW + 0.06)),
    new THREE.LineBasicMaterial({ color: 0x38bdf8 })
  );
  cacHl.position.set(cacCX, FLOOR_Y + UNIT_H / 2, cacCZ);
  cacHl.visible = false;
  cacGroup.add(cacHl);

  const cacInfo = {
    kind: 'cooling',
    name: 'Confinamiento de Pasillo Frío (CAC)',
    level: 'ASHRAE TC 9.9 Clase A1 · 1.20 m Ancho',
    badgeColor: '#0284c7',
    specs: [
      'Dimensiones exactas: 3.72 m largo × 1.20 m ancho × 2.10 m alto (2 baldosas perforadas)',
      'Consigna ambiental: 22.0 °C ± 1 °C (rango recomendado 18–27 °C) | Humedad: 40–55 % HR',
      'Techo de policarbonato autoextinguible con travesaños de fusible térmico (NFPA 75/2001)',
      'Puertas corredizas dobles de vidrio templado en ambos extremos + sensores T°/HR Modbus TCP en 3 alturas',
    ],
    highlightMesh: cacHl,
  };
  registerClickable(roofPanel, cacInfo);
  layers.cac.add(cacGroup);

  // Control animado de puertas corredizas CAC
  let doorsOpen = false;
  let doorProgress = 0;
  function toggleCACDoors(forceState) {
    doorsOpen = typeof forceState === 'boolean' ? forceState : !doorsOpen;
    return doorsOpen;
  }
  function setCACDoorsInstant(open) {
    doorsOpen = open;
    doorProgress = open ? 1 : 0;
    slidingDoors.forEach(({ leaf, closedZ, openZ }) => {
      leaf.position.z = closedZ + (openZ - closedZ) * doorProgress;
    });
  }

  // ===========================================================================
  // 3. FLUJO TÉRMICO ANIMADO EN TIEMPO REAL (InstancedMesh: Frío + Caliente)
  // ===========================================================================
  const arrowGeo = new THREE.ConeGeometry(0.042, 0.16, 8);
  arrowGeo.rotateX(Math.PI / 2); // Punta hacia +Z

  // Partículas de Aire Frío (cian/azul #0ea5e9): salen de InRow-1/2 y baldosas perforadas hacia frentes de racks
  const coldCount = 44;
  const coldMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.85, transparent: true, opacity: 0.78
  });
  const coldMesh = new THREE.InstancedMesh(arrowGeo, coldMat, coldCount);
  const coldParticles = [];
  for (let i = 0; i < coldCount; i++) {
    const srcX = i % 2 === 0 ? -3.59 : -2.03; // InRow-1 o InRow-2
    const targetRow = i % 3 === 0 ? -1 : 1;   // -1 hacia Fila A (-3.6), +1 hacia Fila B (-2.4)
    coldParticles.push({
      phase: (i / coldCount),
      srcX,
      dstX: -4.1 + (i % 7) * 0.55,
      yBase: FLOOR_Y + 0.12 + (i % 5) * 0.36,
      targetRow,
      speed: 0.22 + (i % 4) * 0.03,
    });
  }
  layers.airflow.add(coldMesh);

  // Partículas de Aire Caliente (naranja-rojo #ef4444): salen de trasera de racks hacia pasillos calientes y retornan a InRow-1/2
  const hotCount = 40;
  const hotMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.8, transparent: true, opacity: 0.72
  });
  const hotMesh = new THREE.InstancedMesh(arrowGeo, hotMat, hotCount);
  const hotParticles = [];
  const hotRackXs = [-4.06, -3.12, -2.50, -1.56, -4.06, -3.44];
  for (let i = 0; i < hotCount; i++) {
    const isRowA = i < 26;
    const rx = hotRackXs[i % hotRackXs.length];
    const inrowX = Math.abs(rx - (-3.59)) < Math.abs(rx - (-2.03)) ? -3.59 : -2.03;
    hotParticles.push({
      phase: (i / hotCount),
      isRowA,
      srcX: rx,
      dstX: inrowX,
      yBase: FLOOR_Y + 0.35 + (i % 4) * 0.42,
      speed: 0.20 + (i % 3) * 0.03,
    });
  }
  layers.airflow.add(hotMesh);

  const dummy = new THREE.Object3D();
  const nextPos = new THREE.Vector3();

  function updateCooling(nowMs, dtSec) {
    // 1. Deslizamiento suave de puertas CAC
    const targetProg = doorsOpen ? 1 : 0;
    doorProgress += (targetProg - doorProgress) * Math.min(1, dtSec * 6.5);
    slidingDoors.forEach(({ leaf, closedZ, openZ }) => {
      leaf.position.z = closedZ + (openZ - closedZ) * doorProgress;
    });

    if (!layers.airflow.visible) return;
    const tSec = nowMs * 0.001;

    // 2. Actualizar partículas de aire frío
    for (let i = 0; i < coldCount; i++) {
      const p = coldParticles[i];
      const u = (p.phase + tSec * p.speed) % 1;
      const uNext = Math.min(u + 0.02, 1);

      const getColdPos = (s) => {
        const x = THREE.MathUtils.lerp(p.srcX, p.dstX, s);
        const z = s < 0.45
          ? THREE.MathUtils.lerp(-3.55, -3.00, s / 0.45)
          : THREE.MathUtils.lerp(-3.00, p.targetRow < 0 ? -3.58 : -2.42, (s - 0.45) / 0.55);
        const y = p.yBase + Math.sin(s * Math.PI) * 0.18;
        return [x, y, z];
      };
      const [x, y, z] = getColdPos(u);
      const [nx, ny, nz] = getColdPos(uNext);
      dummy.position.set(x, y, z);
      nextPos.set(nx, ny, nz);
      dummy.lookAt(nextPos);
      const sc = Math.sin(u * Math.PI);
      dummy.scale.setScalar(0.55 + 0.45 * sc);
      dummy.updateMatrix();
      coldMesh.setMatrixAt(i, dummy.matrix);
    }
    coldMesh.instanceMatrix.needsUpdate = true;

    // 3. Actualizar partículas de aire caliente (retorno hacia pasillos calientes)
    for (let i = 0; i < hotCount; i++) {
      const p = hotParticles[i];
      const u = (p.phase + tSec * p.speed) % 1;
      const uNext = Math.min(u + 0.02, 1);

      const getHotPos = (s) => {
        const x = THREE.MathUtils.lerp(p.srcX, p.dstX, s);
        const zOut = p.isRowA ? -4.85 : -1.15;
        const zPeak = p.isRowA ? -5.35 : -0.65;
        const zBack = p.isRowA ? -4.82 : -1.18;
        const z = s < 0.5
          ? THREE.MathUtils.lerp(zOut, zPeak, s / 0.5)
          : THREE.MathUtils.lerp(zPeak, zBack, (s - 0.5) / 0.5);
        const y = p.yBase + s * 0.25;
        return [x, y, z];
      };
      const [x, y, z] = getHotPos(u);
      const [nx, ny, nz] = getHotPos(uNext);
      dummy.position.set(x, y, z);
      nextPos.set(nx, ny, nz);
      dummy.lookAt(nextPos);
      const sc = Math.sin(u * Math.PI);
      dummy.scale.setScalar(0.55 + 0.45 * sc);
      dummy.updateMatrix();
      hotMesh.setMatrixAt(i, dummy.matrix);
    }
    hotMesh.instanceMatrix.needsUpdate = true;
  }

  return { updateCooling, toggleCACDoors, setCACDoorsInstant };
}
