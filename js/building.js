import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { BUILDING_DIMS, ZONES } from './data.js';

export function buildArchitecture(scene, mats, layers, registerClickable) {
  const wallMeshes = [];
  const cuttableElements = []; // Puertas y ventanal NOC sincronizados con el modo de muros
  const cctvMeshes = [];       // Cámaras CCTV montadas al borde del muro o postes del cerco

  function addBox(w, h, d, mat, x, y, z, parent = scene) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addWall(w, d, x, z, isExterior = false) {
    const h = BUILDING_DIMS.wallHeight;
    const m = addBox(w, h, d, mats.rf120Wall, x, h / 2, z, layers.walls);
    m.userData.fullH = h;
    m.userData.cutH = BUILDING_DIMS.wallCutHeight;
    m.userData.isExterior = isExterior;
    wallMeshes.push(m);
    return m;
  }

  // 1. Losa base estructural (15.0 x 12.0 m)
  addBox(BUILDING_DIMS.width + 0.4, 0.20, BUILDING_DIMS.depth + 0.4, mats.baseSlab, 0, -0.10, 0);

  // 2. Pisos de los 7 ambientes + Patio Técnico Exterior
  const floorMatMap = {
    whitespace: mats.raisedFloor,
    electrical: mats.epoxyFloor,
    corridor: mats.corridorFloor,
    staging: mats.concreteFloor,
    noc: mats.nocFloor,
    er: mats.erFloor,
    mechanical: mats.concreteFloor,
    patio: mats.concreteFloor,
  };

  ZONES.forEach((zone) => {
    const w = zone.xMax - zone.xMin;
    const d = zone.zMax - zone.zMin;
    const cx = (zone.xMin + zone.xMax) / 2;
    const cz = (zone.zMin + zone.zMax) / 2;

    if (zone.id === 'whitespace') {
      // Piso técnico elevado real de 0.50 m
      addBox(w, 0.04, d, mats.concreteFloor, cx, 0.02, cz);
      const topFloor = addBox(w, 0.06, d, mats.raisedFloor, cx, 0.47, cz);
      registerClickable(topFloor, { kind: 'zone', ...zone });

      // Pedestales metálicos visibles en el borde del plenum (0.50 m)
      for (let px = zone.xMin + 0.3; px <= zone.xMax - 0.2; px += 0.6) {
        addBox(0.04, 0.42, 0.04, mats.aluminum, px, 0.24, zone.zMax - 0.06);
        addBox(0.04, 0.42, 0.04, mats.aluminum, px, 0.24, zone.zMin + 0.06);
      }

      // Franja de baldosas perforadas ajustada exactamente al ancho de Fila A/B (X ∈ [-4.40, -0.60], Z ∈ [-3.60, -2.40])
      if (mats.perforatedTile.map) {
        mats.perforatedTile.map.repeat.set(3.80 / 0.6, 1.20 / 0.6);
      }
      addBox(3.80, 0.012, 1.20, mats.perforatedTile, -2.50, 0.506, -3.00);

      // Rampa metálica de acceso pesado frente a la puerta doble (X = -2.5, Z = 0.0)
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.50, 0.90), mats.aluminum);
      ramp.position.set(-2.5, 0.25, 0.45);
      ramp.rotation.x = 0.45;
      ramp.scale.set(1, 0.12, 1);
      scene.add(ramp);
    } else if (zone.id === 'patio') {
      const patioSlab = addBox(w, 0.16, d, mats.concreteFloor, cx, -0.08, cz);
      registerClickable(patioSlab, { kind: 'zone', ...zone });
      addBox(3.0, 0.18, 2.0, mats.baseSlab, 10.6, 0.09, 2.8);
      addBox(2.0, 0.15, 4.6, mats.baseSlab, 10.5, 0.075, -2.6);
    } else {
      const fl = addBox(w, 0.04, d, floorMatMap[zone.id], cx, 0.02, cz);
      registerClickable(fl, { kind: 'zone', ...zone });
    }

    const div = document.createElement('div');
    div.className = 'room-label';
    div.innerHTML = `${zone.name}<span>${zone.area.split('(')[0].trim()} · ${zone.level.split('—')[0].trim()}</span>`;
    const labelObj = new CSS2DObject(div);
    labelObj.position.set(cx, zone.labelY, cz);
    labelObj.userData.zoneId = zone.id;
    layers.labels.add(labelObj);
  });

  // 3. Muros Perimetrales RF-120 (0.20 m)
  const tExt = BUILDING_DIMS.extWallThick;
  const tInt = BUILDING_DIMS.intWallThick;

  addWall(15.2, tExt, 0, -6.0, true);
  addWall(tExt, 8.6, -7.5, -1.7, true);
  addWall(tExt, 1.6, -7.5, 5.2, true);
  addWall(tExt, 8.8, 7.5, -1.6, true);
  addWall(tExt, 2.0, 7.5, 5.0, true);
  addWall(7.6, tExt, -3.7, 6.0, true);
  addWall(5.6, tExt, 4.7, 6.0, true);

  // 4. Tabiques Interiores RF-120 (0.15 m)
  addWall(tInt, 6.0, 2.5, -3.0, false);
  addWall(4.1, tInt, -5.45, 0.0);
  addWall(5.8, tInt, 1.3, 0.0);
  addWall(2.3, tInt, 6.35, 0.0);
  addWall(2.2, tInt, -6.4, 1.0);
  addWall(3.2, tInt, 1.5, 1.0);
  addWall(2.4, tInt, 6.3, 1.0);
  addWall(tInt, 5.0, -3.5, 3.5);
  addWall(tInt, 5.0, 0.1, 3.5);
  addWall(tInt, 5.0, 3.1, 3.5);

  // 5. Puertas, Ventanal NOC y Esclusa Mantrap (sincronizados con altura de muros)
  function addCuttableDoor(w, h, d, x, z, mat = mats.fireDoor, isGlass = false) {
    const grp = new THREE.Group();
    const frame = addBox(w + 0.10, h, d + 0.04, mats.aluminum, 0, h / 2, 0, grp);
    const leaf = addBox(w, h - 0.04, d, isGlass ? mats.glass : mat, 0, h / 2, 0, grp);
    grp.position.set(x, 0, z);
    grp.userData.fullH = h;
    grp.userData.cutH = BUILDING_DIMS.wallCutHeight;
    layers.security.add(grp);
    cuttableElements.push(grp);
    return grp;
  }

  addCuttableDoor(1.80, 2.30, 0.08, -2.5, 0.0, mats.fireDoor, false);
  addCuttableDoor(0.08, 2.30, 1.80, -7.5, 3.5, mats.fireDoor, false);
  addCuttableDoor(0.08, 2.20, 1.20, 7.5, 3.4, mats.fireDoor, false);
  addCuttableDoor(1.60, 2.20, 0.06, 1.0, 0.0, mats.glass, true);
  addCuttableDoor(1.60, 2.20, 0.06, 1.0, 6.0, mats.glass, true);

  // Ventanal de vidrio templado NOC (parte inferior en y=0.90 en modo full, recortado a 1.20 en cut)
  const nocWin = addBox(3.0, 1.20, 0.06, mats.glass, -1.7, 0.60, 1.0, layers.security);
  nocWin.userData.fullH = 1.20;
  nocWin.userData.cutH = 1.20;
  nocWin.userData.isWindow = true;
  cuttableElements.push(nocWin);

  // 6. Cerco Perimetral del Patio Técnico Exterior y Cámaras CCTV
  const fenceH = 2.2;
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x64748b, wireframe: true, opacity: 0.42, transparent: true });
  addBox(6.0, fenceH, 0.05, fenceMat, 10.5, fenceH / 2, -6.0, layers.security);
  addBox(6.0, fenceH, 0.05, fenceMat, 10.5, fenceH / 2, 6.0, layers.security);
  addBox(0.05, fenceH, 12.0, fenceMat, 13.5, fenceH / 2, 0, layers.security);
  [ [7.5, -6.0], [10.5, -6.0], [13.5, -6.0], [13.5, 0], [13.5, 6.0], [10.5, 6.0], [7.5, 6.0] ].forEach(([px, pz]) => {
    addBox(0.10, fenceH + 0.1, 0.10, mats.darkMetal, px, fenceH / 2, pz, layers.security);
  });

  // Cámaras CCTV: 2 en postes del cerco exterior (fijas a 2.25 m) y 2 en esquinas del muro oeste (sincronizadas)
  [ [13.5, -6.0, false], [13.5, 6.0, false], [-7.55, -6.05, true], [-7.55, 6.05, true] ].forEach(([cx, cz, onWall]) => {
    const cam = addBox(0.18, 0.13, 0.30, mats.darkMetal, cx, onWall ? 3.05 : fenceH + 0.08, cz, layers.security);
    cam.userData.onWall = onWall;
    cctvMeshes.push(cam);
  });

  // 7. Cotas Perimetrales Discretas
  function addDimLine(x1, z1, x2, z2, text) {
    const pts = [new THREE.Vector3(x1, 0.03, z1), new THREE.Vector3(x2, 0.03, z2)];
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x0f2c59 }));
    layers.dims.add(line);
    const d = document.createElement('div');
    d.className = 'room-label';
    d.textContent = text;
    const lbl = new CSS2DObject(d);
    lbl.position.set((x1 + x2) / 2, 0.08, (z1 + z2) / 2);
    layers.dims.add(lbl);
  }
  addDimLine(-7.5, 6.8, 7.5, 6.8, '15.00 m (180 m²)');
  addDimLine(-8.3, -6.0, -8.3, 6.0, '12.00 m');
  addDimLine(7.5, 6.8, 13.5, 6.8, '6.00 m (Patio)');

  // Sincronización de Muros + Puertas + Cámaras CCTV
  function setWallMode(mode) {
    const hidden = mode === 'hidden';
    layers.walls.visible = !hidden;

    wallMeshes.forEach((m) => {
      if (!hidden) {
        const targetH = mode === 'cut' ? m.userData.cutH : m.userData.fullH;
        m.scale.y = targetH / m.userData.fullH;
        m.position.y = targetH / 2;
      }
    });

    cuttableElements.forEach((el) => {
      el.visible = !hidden;
      if (!hidden && !el.userData.isWindow) {
        const targetH = mode === 'cut' ? el.userData.cutH : el.userData.fullH;
        el.scale.y = targetH / el.userData.fullH;
      } else if (!hidden && el.userData.isWindow) {
        el.position.y = mode === 'cut' ? 0.60 : 1.55;
      }
    });

    cctvMeshes.forEach((cam) => {
      if (cam.userData.onWall) {
        cam.visible = !hidden;
        cam.position.y = mode === 'cut' ? BUILDING_DIMS.wallCutHeight + 0.07 : BUILDING_DIMS.wallHeight - 0.15;
      }
    });
  }

  return { setWallMode };
}
