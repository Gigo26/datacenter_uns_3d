import * as THREE from 'three';

function makeCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createMaterials() {
  // 1. Baldosas técnicas antiestáticas 60x60 cm (White Space)
  const tileTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, s, s);
    // Sutil moteado antiestático
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.22)' : 'rgba(255,255,255,0.35)';
      ctx.fillRect((i * 37) % s, (i * 53) % s, 2, 2);
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, s, s);
  }, 10 / 0.6, 6 / 0.6);

  // 2. Baldosas perforadas oscuras/metálicas (Franja Pasillo Frío CAC 1.20 m)
  const perfTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#334155';
    const pad = 26;
    const step = (s - pad * 2) / 10;
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        ctx.fillRect(pad + x * step, pad + y * step, step * 0.55, step * 0.55);
      }
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, s, s);
  }, 8.4 / 0.6, 1.2 / 0.6);

  // 3. Piso epóxico industrial con franja amarilla/negra (Cuarto Eléctrico)
  const epoxyTex = makeCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, s, s);
    // Borde de seguridad amarillo y negro
    const b = 22;
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, s, b);
    ctx.fillRect(0, s - b, s, b);
    ctx.fillRect(0, 0, b, s);
    ctx.fillRect(s - b, 0, b, s);
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < s; i += 32) {
      ctx.fillRect(i, 0, 14, b);
      ctx.fillRect(i, s - b, 14, b);
    }
  }, 1, 1);

  // 4. Concreto pulido industrial (Staging / Mecánico / Patio)
  const concreteTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(100,116,139,0.14)' : 'rgba(255,255,255,0.18)';
      ctx.fillRect((i * 73) % s, (i * 29) % s, 3, 3);
    }
    ctx.strokeStyle = 'rgba(100,116,139,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, s, s);
  }, 4, 4);

  // 5. Muro cortafuego RF-120 mate arquitectónico
  const wallTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, s - 16, s, 16); // rodapié oscuro
  }, 3, 1);

  return {
    raisedFloor: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.42, metalness: 0.08 }),
    perforatedTile: new THREE.MeshStandardMaterial({ map: perfTex, roughness: 0.35, metalness: 0.45 }),
    epoxyFloor: new THREE.MeshStandardMaterial({ map: epoxyTex, roughness: 0.28, metalness: 0.05 }),
    concreteFloor: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.85, metalness: 0.02 }),
    nocFloor: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.05 }),
    erFloor: new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.35, metalness: 0.08 }),
    corridorFloor: new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.45, metalness: 0.05 }),
    baseSlab: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.05 }),
    rf120Wall: new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.75, metalness: 0.02 }),
    aluminum: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.8 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.75 }),
    fireDoor: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.4 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.35,
    }),
    safetyGreen: new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 }),
    safetyYellow: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
  };
}
