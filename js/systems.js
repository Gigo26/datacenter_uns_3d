import * as THREE from 'three';

function makeUpsFaceTexture(title, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 506);
  // Franja de rama eléctrica (Azul A / Roja B)
  ctx.fillStyle = accentHex;
  ctx.fillRect(14, 16, 228, 22);
  // Pantalla táctil LCD Galaxy VS
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(46, 72, 164, 96);
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 20px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 108);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px monospace';
  ctx.fillText('20 kVA · ON-LINE', 128, 134);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('LOAD 42% | 30 min', 128, 156);
  // Barra LED de estado verde
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(64, 182, 128, 8);
  // Rejilla inferior de ventilación
  ctx.fillStyle = '#cbd5e1';
  for (let y = 260; y < 465; y += 14) {
    ctx.fillRect(28, y, 200, 7);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVideowallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 1024, 384);

  // 6 paneles (3x2) simulando Zabbix 7.0.32 LTS + SIEM Wazuh + DCIM PUE
  const titles = [
    'ZABBIX 7.0.32 — CLÚSTER VMWARE B1',
    'DCIM ENERGÍA — PUE: 1.50 | 18.99 kW',
    'SIEM WAZUH — ZERO TRUST / SURICATA',
    'CLIMA InRow DX — CAC: 22.0°C | 45%HR',
    'RESPALDOS URBACKUP VLAN 60 (3-2-1-1-0)',
    'PoC E-08 HITL — RTO 6.78 s | OK',
  ];
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 3; col++) {
      const x = 14 + col * 336;
      const y = 14 + r * 184;
      ctx.fillStyle = '#111827';
      ctx.fillRect(x, y, 322, 170);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 322, 170);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
      ctx.fillText(titles[r * 3 + col], x + 12, y + 24);
      // Gráficas de telemetría simuladas
      ctx.strokeStyle = r === 0 && col === 2 ? '#f59e0b' : '#22c55e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px < 280; px += 14) {
        const gy = y + 125 - Math.sin(px * 0.08 + col + r) * 24 - (px % 28);
        if (px === 0) ctx.moveTo(x + 18 + px, gy);
        else ctx.lineTo(x + 18 + px, gy);
      }
      ctx.stroke();
      // Barras KPI
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = b === 4 ? '#06b6d4' : '#1d4ed8';
        const bh = 22 + ((b * 17 + col * 11) % 35);
        ctx.fillRect(x + 22 + b * 54, y + 158 - bh, 34, bh);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildSystems(scene, mats, layers, registerClickable) {
  const condenserFans = [];

  const whiteCabinetMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.25, roughness: 0.4 });
  const graySwitchgearMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.45 });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.45 });
  const tealAccentMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, metalness: 0.35, roughness: 0.4 });
  const nfpaRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.45, roughness: 0.3 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });

  function addBox(w, h, d, mat, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function registerGroup(grp, info, boxSize, boxCenter) {
    const hl = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(...boxSize)),
      new THREE.LineBasicMaterial({ color: 0x0ea5e9 })
    );
    hl.position.set(...boxCenter);
    hl.visible = false;
    grp.add(hl);
    const fullInfo = { ...info, highlightMesh: hl };
    grp.traverse((ch) => { if (ch.isMesh) registerClickable(ch, fullInfo); });
  }

  // ===========================================================================
  // 1. CUARTO ELÉCTRICO (X ∈ [2.5, 7.5], Z ∈ [-6.0, 0.0]) — Orientado hacia +Z (cámara 'electrical')
  // ===========================================================================
  // 1a) UPS Rama A (20 kVA) + Banco Baterías (32×12V/40Ah) en X=3.75, Z=-2.70 mirando a +Z
  function buildUpsUnit(id, x, z, accentHex, stripeMat) {
    const grp = new THREE.Group();
    grp.position.set(x, 0.04, z);
    const faceTex = makeUpsFaceTexture(id, accentHex);
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35, metalness: 0.2 });
    const upsMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.85, 0.85),
      [whiteCabinetMat, whiteCabinetMat, whiteCabinetMat, whiteCabinetMat, faceMat, whiteCabinetMat]
    );
    upsMesh.position.set(-0.42, 0.925, 0);
    upsMesh.castShadow = true;
    grp.add(upsMesh);
    // Gabinete de banco de baterías adyacente (384 VDC)
    addBox(0.70, 1.75, 0.80, whiteCabinetMat, 0.38, 0.875, 0, grp);
    addBox(0.68, 0.08, 0.02, stripeMat, 0.38, 1.65, 0.405, grp);

    registerGroup(grp, {
      kind: 'cooling',
      name: `${id} (20 kVA On-Line) + Banco Baterías`,
      level: 'Cuarto Eléctrico · Redundancia 2N',
      badgeColor: accentHex,
      specs: [
        'Potencia nominal: 20 kVA / 18 kW (FP 0.9) doble conversión On-Line',
        'Banco de baterías: 32× 12V / 40Ah (bus 384 VDC) · Autonomía 30 min a plena carga',
        'Esquema 2N activo-activo independiente (Rama A azul / Rama B roja)',
      ],
    }, [1.60, 1.92, 0.92], [0, 0.96, 0]);
    layers.systems.add(grp);
  }
  buildUpsUnit('UPS RAMA A', 3.75, -2.70, '#2563eb', blueStripeMat);
  buildUpsUnit('UPS RAMA B', 6.15, -2.70, '#dc2626', redStripeMat);

  // 1b) Tableros Eléctricos 2N (Rama A, Transferencia ATS <15s y Rama B) en muro norte Z = -5.35 mirando a +Z
  const swgGroup = new THREE.Group();
  swgGroup.position.set(5.0, 0.04, -5.35);
  addBox(3.60, 0.10, 0.95, darkBaseMat, 0, 0.05, 0, swgGroup);
  addBox(1.05, 1.95, 0.75, graySwitchgearMat, -1.15, 1.075, 0, swgGroup); // Tablero Rama A
  addBox(1.05, 0.08, 0.02, blueStripeMat, -1.15, 1.92, 0.38, swgGroup);
  addBox(1.15, 1.95, 0.75, graySwitchgearMat, 0, 1.075, 0, swgGroup);     // Tablero ATS < 15s
  addBox(1.05, 1.95, 0.75, graySwitchgearMat, 1.15, 1.075, 0, swgGroup);  // Tablero Rama B
  addBox(1.05, 0.08, 0.02, redStripeMat, 1.15, 1.92, 0.38, swgGroup);
  registerGroup(swgGroup, {
    kind: 'cooling',
    name: 'Tableros de Distribución 2N y Transferencia ATS',
    level: 'Cuarto Eléctrico · Nivel 2',
    badgeColor: '#d97706',
    specs: [
      'Tablero General Rama A (azul) y Rama B (roja) con protecciones SPD y transformador de aislamiento',
      'Tablero de Transferencia Automática (ATS) con conmutación < 15 s hacia Grupo Electrógeno 50 kVA',
      'Puesta a tierra dedicada ANSI/TIA-607-D (barra TMGB, resistencia objetivo < 5 Ω)',
    ],
  }, [3.70, 2.10, 1.00], [0, 1.05, 0]);
  layers.systems.add(swgGroup);

  // ===========================================================================
  // 2. PATIO TÉCNICO EXTERIOR — Exactamente sobre las 2 plataformas de concreto existentes
  // ===========================================================================
  // 2a) Grupo Electrógeno 50 kVA apoyado en Pad 1 (X = 10.6, Y = 0.18, Z = 2.8)
  const genGrp = new THREE.Group();
  genGrp.position.set(10.6, 0.18, 2.8);
  // Bastidor de acero oscuro + cabina insonorizada blanca/teal + escape vertical
  addBox(2.55, 0.22, 1.25, darkBaseMat, 0, 0.11, 0, genGrp);
  addBox(2.45, 1.28, 1.15, whiteCabinetMat, 0, 0.86, 0, genGrp);
  // Puertas de inspección con marcos teal (estilo referencia)
  addBox(0.75, 0.92, 0.04, tealAccentMat, -0.35, 0.82, 0.58, genGrp);
  addBox(0.75, 0.92, 0.04, tealAccentMat, 0.52, 0.82, 0.58, genGrp);
  addBox(0.68, 0.84, 0.05, whiteCabinetMat, -0.35, 0.82, 0.585, genGrp);
  addBox(0.68, 0.84, 0.05, whiteCabinetMat, 0.52, 0.82, 0.585, genGrp);
  // Panel de control frontal izquierdo
  addBox(0.42, 0.55, 0.06, darkBaseMat, -0.95, 0.92, 0.58, genGrp);
  // Tubo silenciador vertical de acero inoxidable
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 16), mats.aluminum);
  exhaust.position.set(0.05, 1.85, 0);
  exhaust.castShadow = true;
  genGrp.add(exhaust);

  registerGroup(genGrp, {
    kind: 'cooling',
    name: 'Grupo Electrógeno Diésel 50 kVA (Insonorizado)',
    level: 'Patio Técnico Exterior · Respaldo Prolongado',
    badgeColor: '#0d9488',
    specs: [
      'Potencia nominal: 50 kVA / 40 kW efectivos (FP 0.8) — cubre los 18.99 kW totales con holgura',
      'Doble batería de arranque redundante (mitigación riesgo R-03 en Matriz E-03)',
      'Transferencia automática ATS < 15 s · Tanque diario de ~300 L (≥ 24 h continuas al 75 % de carga)',
    ],
  }, [2.65, 2.25, 1.35], [0, 1.12, 0]);
  layers.systems.add(genGrp);

  // 2b) 3× Condensadoras Exteriores InRow DX apoyadas exactamente en Pad 2 (X = 10.5, Y = 0.15, Z = -4.05, -2.60, -1.15)
  [-4.05, -2.60, -1.15].forEach((cz, idx) => {
    const condGrp = new THREE.Group();
    condGrp.position.set(10.5, 0.15, cz);
    addBox(1.15, 1.05, 1.05, whiteCabinetMat, 0, 0.525, 0, condGrp);
    // Rejillas laterales
    addBox(1.17, 0.75, 0.82, graySwitchgearMat, 0, 0.52, 0, condGrp);
    // Anillo superior de ventilador + aspas giratorias animadas
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20), darkBaseMat);
    shroud.position.set(0, 1.08, 0);
    condGrp.add(shroud);
    const fanHub = new THREE.Group();
    fanHub.position.set(0, 1.10, 0);
    addBox(0.74, 0.02, 0.10, mats.darkMetal, 0, 0, 0, fanHub);
    addBox(0.10, 0.02, 0.74, mats.darkMetal, 0, 0, 0, fanHub);
    condGrp.add(fanHub);
    condenserFans.push({ fan: fanHub, active: idx < 2 });

    registerGroup(condGrp, {
      kind: 'cooling',
      name: `Condensadora Exterior InRow DX #${idx + 1} (5 TR)`,
      level: idx < 2 ? 'Patio Exterior · ACTIVA' : 'Patio Exterior · RESERVA N+1',
      badgeColor: '#0891b2',
      specs: [
        'Condensación seca por aire (WUE = 0.00 L/kWh)',
        'Serpentines con recubrimiento anticorrosivo Gold Fin C5-M y tornillería acero inox. AISI 316 (clima costero)',
        'Conectada por tubería frigorífica aislada R410A al Cuarto Mecánico y Sala Blanca',
      ],
    }, [1.22, 1.18, 1.12], [0, 0.59, 0]);
    layers.systems.add(condGrp);
  });

  // ===========================================================================
  // 3. CUARTO MECÁNICO (X ∈ [3.1, 7.5], Z ∈ [1.0, 6.0]) — Banco NFPA 2001 + VESDA
  // ===========================================================================
  const nfpaGrp = new THREE.Group();
  nfpaGrp.position.set(5.3, 0.04, 1.75);
  addBox(2.40, 0.08, 0.75, darkBaseMat, 0, 0.04, 0, nfpaGrp);
  // 6 cilindros rojos de agente limpio NFPA 2001 con válvulas de bronce y colector galvanizado
  for (let c = 0; c < 6; c++) {
    const cx = -0.95 + c * 0.38;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.45, 16), nfpaRedMat);
    cyl.position.set(cx, 0.80, 0);
    cyl.castShadow = true;
    nfpaGrp.add(cyl);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.16, 10), brassMat);
    valve.position.set(cx, 1.60, 0);
    nfpaGrp.add(valve);
  }
  // Colector horizontal galvanizado superior
  const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.30, 12), mats.aluminum);
  headerPipe.rotation.z = Math.PI / 2;
  headerPipe.position.set(0, 1.82, 0);
  nfpaGrp.add(headerPipe);
  // Panel central VESDA adyacente
  addBox(0.45, 0.55, 0.18, darkBaseMat, -1.65, 1.35, -0.45, nfpaGrp);

  registerGroup(nfpaGrp, {
    kind: 'cooling',
    name: 'Banco Agente Limpio NFPA 2001 + Panel VESDA',
    level: 'Cuarto Mecánico · Extinción Automática',
    badgeColor: '#dc2626',
    specs: [
      '6 cilindros de agente limpio dieléctrico (HFC-227ea / FK-5-1-12) para 180 m³ de Sala Blanca',
      'Descarga automática en ≤ 10 s con retardo de evacuación de 30 s y corte de climatización InRow',
      'Detección temprana por aspiración láser VESDA integrada al NOC/SOC',
    ],
  }, [2.50, 1.95, 0.85], [0, 0.98, 0]);
  layers.systems.add(nfpaGrp);

  // ===========================================================================
  // 4. SALA NOC / SOC (X ∈ [-3.5, 0.1], Z ∈ [1.0, 6.0])
  // Videowall en PARED LATERAL OESTE (X = -3.32) + 2 escritorios orientados hacia ella (NO tapa el ventanal norte!)
  // ===========================================================================
  const nocGrp = new THREE.Group();
  const vwTex = makeVideowallTexture();
  const vwMat = new THREE.MeshStandardMaterial({ map: vwTex, emissiveMap: vwTex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.25 });
  // Videowall montado en pared oeste (X = -3.32, Z = 3.50, mirando a +X)
  const vwFrame = addBox(0.10, 1.25, 3.10, darkBaseMat, -3.34, 1.50, 3.50, nocGrp);
  const vwScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.00, 1.16), vwMat);
  vwScreen.position.set(-3.285, 1.50, 3.50);
  vwScreen.rotation.y = Math.PI / 2;
  nocGrp.add(vwScreen);
  // Pantalla superior izquierda con captura REAL del Dashboard Zabbix (Entregable E-07)
  const zbxTex = new THREE.TextureLoader().load('assets/zabbix_dashboard.png');
  zbxTex.colorSpace = THREE.SRGBColorSpace;
  const zbxMat = new THREE.MeshStandardMaterial({ map: zbxTex, emissiveMap: zbxTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.25 });
  const zbxPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.51), zbxMat);
  zbxPanel.position.set(-3.280, 1.77, 4.49); // Superior izquierda vista desde el operador mirando a -X
  zbxPanel.rotation.y = Math.PI / 2;
  nocGrp.add(zbxPanel);

  // 2 Escritorios ergonómicos de operadores orientados hacia el Videowall (-X), dejando libre el ventanal norte (Z = 1.0)
  [2.55, 4.45].forEach((dz) => {
    addBox(0.75, 0.05, 1.50, deskMat, -1.65, 0.76, dz, nocGrp);      // Tablero escritorio
    addBox(0.06, 0.74, 1.42, mats.aluminum, -1.65, 0.37, dz, nocGrp); // Patas
    // 2 monitores por estación orientados hacia +X (operador mirando a -X)
    addBox(0.04, 0.34, 0.56, darkBaseMat, -1.82, 1.02, dz - 0.34, nocGrp);
    addBox(0.04, 0.34, 0.56, darkBaseMat, -1.82, 1.02, dz + 0.34, nocGrp);
    // Silla ergonómica
    addBox(0.46, 0.08, 0.46, darkBaseMat, -0.95, 0.48, dz, nocGrp);
    addBox(0.08, 0.55, 0.44, darkBaseMat, -0.74, 0.78, dz, nocGrp);
  });

  registerGroup(nocGrp, {
    kind: 'cooling',
    name: 'Sala NOC / SOC — Videowall Zabbix + Wazuh',
    level: 'Operación 24/7 · VLAN 10 / VLAN 40',
    badgeColor: '#0f2c59',
    specs: [
      'Videowall de 6 pantallas en muro lateral oeste (sin obstruir el ventanal hacia Sala Blanca)',
      'Supervisión en vivo de Zabbix 7.0.32 LTS, DCIM (PUE 1.50), SIEM Wazuh, UrBackup y PoC E-08',
      'Dos estaciones ergonómicas de operación 24/7 con control CCTV y acceso biométrico',
    ],
  }, [3.00, 2.05, 3.60], [-2.00, 1.05, 3.50]);
  layers.systems.add(nocGrp);

  // ===========================================================================
  // 5. DETALLES EN CUARTO ER (ODFs) Y STAGING AREA (MESA DE TRABAJO)
  // ===========================================================================
  // Cuarto ER: 2 gabinetes ODF de acometida ISP 1 y 2
  addBox(0.60, 1.90, 0.60, darkBaseMat, 1.15, 0.99, 5.20, layers.systems);
  addBox(0.60, 1.90, 0.60, darkBaseMat, 2.05, 0.99, 5.20, layers.systems);
  // Staging Area: mesa de pre-configuración y pallet de desembalaje
  addBox(1.80, 0.85, 0.85, graySwitchgearMat, -5.50, 0.465, 5.10, layers.systems);
  addBox(1.20, 0.14, 1.00, brassMat, -5.50, 0.11, 2.60, layers.systems);

  function updateSystems(dtSec) {
    condenserFans.forEach((item) => {
      if (item.active) {
        item.fan.rotation.y += dtSec * 7.5;
      }
    });
  }

  return { updateSystems };
}
