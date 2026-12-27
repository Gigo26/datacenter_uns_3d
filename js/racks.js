import * as THREE from 'three';
import { BUILDING_DIMS, RACK_LAYOUT } from './data.js';

const U_HEIGHT = 0.0445; // 1U = 44.5 mm
const RACK_W = 0.60;
const RACK_D = 1.20;
const RACK_H = 2.10;
const FLOOR_Y = BUILDING_DIMS.raisedFloorHeight; // 0.50 m

function makeMeshDoorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  // Marco sólido exterior de la puerta
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, c.width, 18);
  ctx.fillRect(0, c.height - 18, c.width, 18);
  ctx.fillRect(0, 0, 18, c.height);
  ctx.fillRect(c.width - 18, 0, 18, c.height);
  // Malla microperforada semitransparente interior
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(18, 18, c.width - 36, c.height - 36);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 1.5;
  for (let x = 22; x < c.width - 18; x += 8) {
    ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, c.height - 18); ctx.stroke();
  }
  for (let y = 22; y < c.height - 18; y += 8) {
    ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(c.width - 18, y); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRackLabelTexture(idText) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f2c59';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`RACK ${idText}`, 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeEquipmentFaceTexture(type, label) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');

  // Fondo chasis base
  const bgMap = {
    patch: '#334155', firewall: '#450a0a', router: '#1e3a8a', switch: '#0f3d52',
    hpe2u: '#18181b', hpe1u: '#18181b', dell2u: '#1f2937', dell1u: '#1f2937',
    brocade: '#1e3a8a', ats: '#7c2d12', nas: '#1e293b', san: '#111827',
    vmware: '#2e1065', lto8: '#18181b', reserve_slot: '#475569', blank_rack: '#334155',
  };
  ctx.fillStyle = bgMap[type] || '#1e293b';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 508, 124);

  if (type === 'patch' || type === 'switch' || type === 'brocade') {
    // Fila densa de puertos Ethernet / Fibra FC
    for (let g = 0; g < 4; g++) {
      for (let p = 0; p < 8; p++) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(36 + g * 112 + p * 12, 34, 9, 24);
        ctx.fillRect(36 + g * 112 + p * 12, 68, 9, 24);
        ctx.fillStyle = type === 'brocade' ? '#38bdf8' : '#22c55e';
        ctx.fillRect(38 + g * 112 + p * 12, 27, 4, 4);
      }
    }
  } else if (type === 'firewall' || type === 'router') {
    ctx.fillStyle = type === 'firewall' ? '#dc2626' : '#2563eb';
    ctx.fillRect(10, 12, 14, 104);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(50 + i * 24, 48, 16, 26);
    }
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(420, 48, 12, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(442, 48, 12, 12);
  } else if (type === 'hpe2u' || type === 'hpe1u' || type === 'vmware') {
    // Bisel plateado HPE + bahías NVMe
    ctx.fillStyle = type === 'vmware' ? '#a855f7' : '#cbd5e1';
    ctx.fillRect(6, 8, 12, 112);
    ctx.fillRect(494, 8, 12, 112);
    for (let b = 0; b < 8; b++) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(32 + b * 54, 22, 46, 84);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(38 + b * 54, 30, 8, 8);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(38 + b * 54, 44, 8, 8);
    }
  } else if (type === 'dell2u' || type === 'dell1u' || type === 'san' || type === 'nas') {
    // Rejilla hexagonal / 12 bahías 3.5"
    for (let col = 0; col < 6; col++) {
      for (let row = 0; row < 2; row++) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(28 + col * 76, 16 + row * 50, 68, 42);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(28 + col * 76, 16 + row * 50, 68, 42);
        ctx.fillStyle = type === 'san' ? '#3b82f6' : '#22c55e';
        ctx.fillRect(34 + col * 76, 22 + row * 50, 6, 10);
      }
    }
  } else if (type === 'ats') {
    // Conmutador ATS naranja cobre con indicador A / B
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(8, 10, 496, 16);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(40, 44, 110, 52);
    ctx.fillStyle = '#22c55e';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('SRC: A+B', 48, 78);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(220, 52, 42, 34);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(280, 52, 42, 34);
  } else if (type === 'lto8') {
    // Librería de cintas LTO-8 4U con ventana de cartuchos y LCD
    ctx.fillStyle = '#090d16';
    ctx.fillRect(26, 18, 220, 92);
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(26, 18, 220, 92);
    for (let s = 0; s < 8; s++) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(36 + s * 25, 28, 18, 72);
    }
    // Pantalla LCD de operador
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(275, 28, 120, 48);
    ctx.fillStyle = '#082f49';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('LTO-8 OK', 290, 58);
  } else if (type === 'reserve_slot' || type === 'blank_rack') {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label.toUpperCase(), 256, 72);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildRacks(scene, mats, layers, registerClickable) {
  const animatedLeds = [];

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.45 });
  const doorTex = makeMeshDoorTexture();
  const frontDoorMat = new THREE.MeshStandardMaterial({
    map: doorTex, transparent: true, opacity: 0.92, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide
  });
  const pduBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.35 });
  const pduRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4, roughness: 0.35 });
  const trayYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.45, roughness: 0.4 });
  const fiberOm4Mat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 });
  const cat6aMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });

  function addBox(w, h, d, mat, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function createServerRack(spec) {
    const rackGroup = new THREE.Group();
    rackGroup.position.set(spec.x, FLOOR_Y, spec.z);
    rackGroup.rotation.y = spec.rotY;

    // 1. Base con patas niveladoras + 4 postes esquineros + techo con paso de cables
    addBox(RACK_W, 0.06, RACK_D, frameMat, 0, 0.05, 0, rackGroup);
    [[-0.26, -0.54], [0.26, -0.54], [-0.26, 0.54], [0.26, 0.54]].forEach(([fx, fz]) => {
      addBox(0.04, 0.04, 0.04, mats.aluminum, fx, 0.02, fz, rackGroup);
      addBox(0.04, RACK_H - 0.10, 0.04, frameMat, fx, RACK_H / 2, fz, rackGroup);
    });
    // Techo
    addBox(RACK_W, 0.05, RACK_D, frameMat, 0, RACK_H - 0.025, 0, rackGroup);
    // Paneles laterales oscuros
    addBox(0.015, RACK_H - 0.10, RACK_D - 0.06, sideMat, -RACK_W / 2 + 0.008, RACK_H / 2, 0, rackGroup);
    addBox(0.015, RACK_H - 0.10, RACK_D - 0.06, sideMat, RACK_W / 2 - 0.008, RACK_H / 2, 0, rackGroup);

    // 2. Puerta frontal de malla microperforada semitransparente + manija vertical (en +Z local)
    addBox(RACK_W - 0.02, RACK_H - 0.14, 0.014, frontDoorMat, 0, RACK_H / 2 - 0.02, RACK_D / 2 - 0.01, rackGroup);
    addBox(0.02, 0.16, 0.03, mats.aluminum, RACK_W / 2 - 0.06, RACK_H / 2, RACK_D / 2 + 0.01, rackGroup);

    // 3. Placa metálica superior frontal con código A1..B5
    const lblMat = new THREE.MeshStandardMaterial({ map: makeRackLabelTexture(spec.id), roughness: 0.35, metalness: 0.2 });
    addBox(0.28, 0.065, 0.012, lblMat, 0, RACK_H - 0.035, RACK_D / 2 + 0.005, rackGroup);

    // 4. Equipos internos exactos por unidad U según P-03
    spec.equipment.forEach((eq) => {
      const eqH = eq.u * U_HEIGHT - 0.004;
      const eqY = 0.08 + (eq.startU - 1) * U_HEIGHT + eqH / 2;
      const eqD = eq.type === 'blank_rack' || eq.type === 'reserve_slot' ? 0.04 : 0.84;
      const eqZ = RACK_D / 2 - 0.06 - eqD / 2;

      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.55, roughness: 0.4 });
      const faceTex = makeEquipmentFaceTexture(eq.type, eq.name);
      const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.35, roughness: 0.35 });
      const boxMats = [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat];

      const eqMesh = new THREE.Mesh(new THREE.BoxGeometry(0.49, eqH, eqD), boxMats);
      eqMesh.position.set(0, eqY, eqZ);
      eqMesh.castShadow = true;
      rackGroup.add(eqMesh);

      // LEDs de estado con animación sutil en equipos activos
      if (eq.type !== 'blank_rack' && eq.type !== 'reserve_slot') {
        const ledColor = eq.type === 'firewall' ? 0xef4444 : (eq.type === 'ats' ? 0xf97316 : (eq.type === 'vmware' ? 0xa855f7 : 0x22c55e));
        const ledMat = new THREE.MeshStandardMaterial({
          color: ledColor, emissive: ledColor, emissiveIntensity: 1.4
        });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.01), ledMat);
        led.position.set(0.21, eqY, RACK_D / 2 - 0.052);
        rackGroup.add(led);
        animatedLeds.push({ mat: ledMat, phase: Math.random() * Math.PI * 2 });
      }
    });

    // 5. PDUs Verticales Zero-U (Rama A Azul izquierda / Rama B Roja derecha) en layers.power
    const pduGroup = new THREE.Group();
    pduGroup.position.set(spec.x, FLOOR_Y, spec.z);
    pduGroup.rotation.y = spec.rotY;
    // Montadas en los rieles traseros (-Z local)
    addBox(0.055, 1.82, 0.055, pduBlueMat, -0.23, 1.02, -RACK_D / 2 + 0.07, pduGroup); // Rama A Azul
    addBox(0.055, 1.82, 0.055, pduRedMat, 0.23, 1.02, -RACK_D / 2 + 0.07, pduGroup);   // Rama B Roja
    // Mini displays LED de carga en ambas PDUs
    const dispMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.2 });
    addBox(0.04, 0.05, 0.01, dispMat, -0.23, 1.55, -RACK_D / 2 + 0.04, pduGroup);
    addBox(0.04, 0.05, 0.01, dispMat, 0.23, 1.55, -RACK_D / 2 + 0.04, pduGroup);
    layers.power.add(pduGroup);

    // 6. Contorno sutil de selección (invisible por defecto, activado al hacer clic)
    const hlBox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(RACK_W + 0.03, RACK_H + 0.03, RACK_D + 0.03)),
      new THREE.LineBasicMaterial({ color: 0x0ea5e9 })
    );
    hlBox.position.set(0, RACK_H / 2, 0);
    hlBox.visible = false;
    rackGroup.add(hlBox);

    // Registrar el rack completo (y sus hijos) como clicable
    const rackInfo = {
      kind: 'rack',
      id: spec.id,
      name: `Rack ${spec.id} — ${spec.role}`,
      level: `Fila ${spec.row} · 42U · Energía 2N (Rama A + B)`,
      badgeColor: '#0f2c59',
      uUsed: `${spec.uUsed}U / 42U`,
      powerW: `${spec.powerW.toLocaleString('es-PE')} W`,
      equipment: spec.equipment.map((e) => `${e.name} (${e.u}U)`),
      highlightMesh: hlBox,
    };
    rackGroup.traverse((child) => {
      if (child.isMesh) {
        registerClickable(child, rackInfo);
      }
    });

    layers.racks.add(rackGroup);
  }

  // Construir los 10 gabinetes A1–A5 y B1–B5
  RACK_LAYOUT.forEach(createServerRack);

  // Panel ciego metálico de cierre (0.30 m) en X = -0.79, Z = -1.80 (extremo este Fila B)
  const closure = addBox(0.30, RACK_H, RACK_D, sideMat, -0.79, FLOOR_Y + RACK_H / 2, -1.80, layers.racks);
  registerClickable(closure, {
    kind: 'zone',
    name: 'Panel de Cierre / Expansión (Fila B)',
    area: '0.30 m × 1.20 m × 2.10 m',
    level: 'Nivel 3 — Alineación CAC',
    badgeColor: '#475569',
    desc: 'Bastidor metálico de cierre de 0.30 m en el extremo este de la Fila B que alinea ambos frentes del Pasillo Frío Confinado (X ∈ [-4.36, -0.64]).'
  });

  // ---------------------------------------------------------------------------
  // 4. CANALIZACIONES AÉREAS: ENERGÍA 2N (Busway) Y CABLEADO ESTRUCTURADO
  // ---------------------------------------------------------------------------
  const rowSpan = 3.84; // X ∈ [-4.42, -0.58]
  const rowCenterX = -2.50;

  // Busways Aéreos 2N (Y = 2.75 m): Rama A Azul y Rama B Roja sobre Fila A (Z=-4.55) y Fila B (Z=-1.45)
  [-4.55, -1.45].forEach((bz) => {
    addBox(rowSpan, 0.06, 0.07, pduBlueMat, rowCenterX, 2.74, bz - 0.06, layers.power); // Busway Rama A
    addBox(rowSpan, 0.06, 0.07, pduRedMat, rowCenterX, 2.74, bz + 0.06, layers.power);  // Busway Rama B
    // Soportes metálicos a los racks
    [-4.1, -2.5, -0.9].forEach((sx) => {
      addBox(0.03, 0.16, 0.22, mats.aluminum, sx, 2.66, bz, layers.power);
    });
  });

  // Bajadas verticales ordenadas desde los Busways a las PDUs traseras de los 10 racks
  RACK_LAYOUT.forEach((spec) => {
    const rearZ = spec.row === 'A' ? spec.z - 0.53 : spec.z + 0.53;
    const busZ = spec.row === 'A' ? -4.55 : -1.45;
    addBox(0.025, 0.16, 0.025, pduBlueMat, spec.x - 0.20, 2.64, (rearZ + busZ) / 2, layers.power);
    addBox(0.025, 0.16, 0.025, pduRedMat, spec.x + 0.20, 2.64, (rearZ + busZ) / 2, layers.power);
  });

  // Bandejas Portacables Escalerilla Amarillo Técnico (#eab308) en Y = 2.84 m
  [-3.95, -2.05].forEach((tz) => {
    // Largueros laterales de la escalerilla
    addBox(rowSpan, 0.05, 0.025, trayYellowMat, rowCenterX, 2.84, tz - 0.13, layers.cabling);
    addBox(rowSpan, 0.05, 0.025, trayYellowMat, rowCenterX, 2.84, tz + 0.13, layers.cabling);
    // Peldaños transversales cada 0.35 m
    for (let px = -4.35; px <= -0.65; px += 0.35) {
      addBox(0.025, 0.02, 0.26, trayYellowMat, px, 2.825, tz, layers.cabling);
    }
    // Mazos visibles de fibra OM4 (aqua) y cobre Cat6A (azul claro)
    addBox(rowSpan - 0.1, 0.028, 0.05, fiberOm4Mat, rowCenterX, 2.85, tz - 0.05, layers.cabling);
    addBox(rowSpan - 0.1, 0.032, 0.06, cat6aMat, rowCenterX, 2.85, tz + 0.05, layers.cabling);
  });

  // Puente aéreo interconectando ambas filas (sobre X = -4.06, Rack A1 MDA -> Rack B1 VMware)
  addBox(0.025, 0.05, 1.90, trayYellowMat, -4.19, 2.84, -3.00, layers.cabling);
  addBox(0.025, 0.05, 1.90, trayYellowMat, -3.93, 2.84, -3.00, layers.cabling);
  for (let pz = -3.80; pz <= -2.20; pz += 0.32) {
    addBox(0.26, 0.02, 0.025, trayYellowMat, -4.06, 2.825, pz, layers.cabling);
  }
  addBox(0.05, 0.028, 1.85, fiberOm4Mat, -4.11, 2.85, -3.00, layers.cabling);
  addBox(0.06, 0.032, 1.85, cat6aMat, -4.01, 2.85, -3.00, layers.cabling);

  function updateLEDs(timeMs) {
    const t = timeMs * 0.004;
    for (let i = 0; i < animatedLeds.length; i++) {
      const item = animatedLeds[i];
      item.mat.emissiveIntensity = 0.8 + 0.9 * (0.5 + 0.5 * Math.sin(t * 2.1 + item.phase));
    }
  }

  return { updateLEDs };
}
