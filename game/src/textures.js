// Procedural canvas PBR textures: flagstones, fluted columns, pointed stained-glass lancets, steel, runes, VFX.
import * as THREE from '../vendor/three.module.min.js';
import { createRng } from './rng.js';

function makeCanvas(w = 256, h = w) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTex(canvas, rx = 1, ry = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createTextures(seed = 101) {
  const rng = createRng(seed);

  // 1. Carved Gothic Flagstones (slate-indigo + damp moss crevices + specular variation)
  const fsCol = makeCanvas(512);
  const fsBmp = makeCanvas(512);
  const fsRgh = makeCanvas(512);
  fsCol.ctx.fillStyle = '#141923';
  fsCol.ctx.fillRect(0, 0, 512, 512);
  fsBmp.ctx.fillStyle = '#181818';
  fsBmp.ctx.fillRect(0, 0, 512, 512);
  fsRgh.ctx.fillStyle = '#d4d4d4';
  fsRgh.ctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let c = -1; c <= 4; c++) {
      const x = c * 128 + off;
      const y = r * 128;
      const v = rng.int(52, 86);
      fsCol.ctx.fillStyle = `rgb(${v},${v + rng.int(4, 11)},${v + rng.int(14, 24)})`;
      fsCol.ctx.fillRect(x + 4, y + 4, 120, 120);
      fsCol.ctx.strokeStyle = 'rgba(185,205,235,0.2)';
      fsCol.ctx.lineWidth = 2;
      fsCol.ctx.strokeRect(x + 7, y + 7, 114, 114);
      for (let s = 0; s < 26; s++) {
        fsCol.ctx.fillStyle = rng.chance(0.5) ? 'rgba(10,14,20,0.24)' : 'rgba(160,180,210,0.14)';
        fsCol.ctx.beginPath();
        fsCol.ctx.arc(x + 8 + rng.next() * 112, y + 8 + rng.next() * 112, rng.range(1.2, 4.2), 0, Math.PI * 2);
        fsCol.ctx.fill();
      }
      if (rng.chance(0.38)) {
        fsCol.ctx.fillStyle = 'rgba(42,68,52,0.32)';
        fsCol.ctx.fillRect(x + 4, y + 4, rng.range(24, 62), rng.range(6, 14));
      }
      const rgh = rng.int(48, 148);
      fsRgh.ctx.fillStyle = `rgb(${rgh},${rgh},${rgh})`;
      fsRgh.ctx.fillRect(x + 5, y + 5, 118, 118);
      const bmp = rng.int(168, 240);
      fsBmp.ctx.fillStyle = `rgb(${bmp},${bmp},${bmp})`;
      fsBmp.ctx.fillRect(x + 5, y + 5, 118, 118);
    }
  }

  // 2. Reliquary Vault Floor (obsidian slate + baroque gold filigree inlay)
  const vf = makeCanvas(256);
  vf.ctx.fillStyle = '#151c28';
  vf.ctx.fillRect(0, 0, 256, 256);
  vf.ctx.fillStyle = '#232e42';
  vf.ctx.beginPath();
  vf.ctx.moveTo(128, 12);
  vf.ctx.lineTo(244, 128);
  vf.ctx.lineTo(128, 244);
  vf.ctx.lineTo(12, 128);
  vf.ctx.closePath();
  vf.ctx.fill();
  vf.ctx.strokeStyle = '#dfb054';
  vf.ctx.lineWidth = 6;
  vf.ctx.stroke();
  vf.ctx.strokeStyle = 'rgba(92,245,224,0.45)';
  vf.ctx.lineWidth = 2;
  vf.ctx.strokeRect(18, 18, 220, 220);
  vf.ctx.fillStyle = '#d4a648';
  vf.ctx.beginPath();
  vf.ctx.arc(128, 128, 14, 0, Math.PI * 2);
  vf.ctx.fill();

  // 3. Fluted Carved Stone Column Texture (12 concave vertical flutes + drum joints + weathering!)
  const plCol = makeCanvas(256, 512);
  const plBmp = makeCanvas(256, 512);
  const plRgh = makeCanvas(256, 512);
  const flutes = 12;
  const fw = 256 / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * fw;
    const gCol = plCol.ctx.createLinearGradient(x, 0, x + fw, 0);
    gCol.addColorStop(0, '#a3aec2');
    gCol.addColorStop(0.22, '#626d82');
    gCol.addColorStop(0.5, '#465063');
    gCol.addColorStop(0.78, '#657188');
    gCol.addColorStop(1, '#a9b3c6');
    plCol.ctx.fillStyle = gCol;
    plCol.ctx.fillRect(x, 0, fw + 0.5, 512);

    const gBmp = plBmp.ctx.createLinearGradient(x, 0, x + fw, 0);
    gBmp.addColorStop(0, '#f2f2f2');
    gBmp.addColorStop(0.22, '#9c9c9c');
    gBmp.addColorStop(0.5, '#343434');
    gBmp.addColorStop(0.78, '#9c9c9c');
    gBmp.addColorStop(1, '#f2f2f2');
    plBmp.ctx.fillStyle = gBmp;
    plBmp.ctx.fillRect(x, 0, fw + 0.5, 512);
  }
  // Horizontal carved stone drum seams + moss stain at base
  plRgh.ctx.fillStyle = '#9e9e9e';
  plRgh.ctx.fillRect(0, 0, 256, 512);
  for (let y = 104; y < 512; y += 128) {
    plCol.ctx.fillStyle = 'rgba(20,24,34,0.62)';
    plCol.ctx.fillRect(0, y, 256, 4);
    plCol.ctx.fillStyle = 'rgba(210,202,184,0.18)';
    plCol.ctx.fillRect(0, y + 4, 256, 3);
    plBmp.ctx.fillStyle = '#181818';
    plBmp.ctx.fillRect(0, y, 256, 5);
  }
  const baseGrad = plCol.ctx.createLinearGradient(0, 410, 0, 512);
  baseGrad.addColorStop(0, 'rgba(34,44,36,0)');
  baseGrad.addColorStop(1, 'rgba(24,34,26,0.58)');
  plCol.ctx.fillStyle = baseGrad;
  plCol.ctx.fillRect(0, 410, 256, 102);

  // 4. Ashlar Gothic Masonry Wall
  const wlCol = makeCanvas(512);
  const wlBmp = makeCanvas(512);
  wlCol.ctx.fillStyle = '#181d28';
  wlCol.ctx.fillRect(0, 0, 512, 512);
  wlBmp.ctx.fillStyle = '#1c1c1c';
  wlBmp.ctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const num = r === 0 || r === 7 ? 2 : 4;
    const bw = 512 / num;
    const off = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= num; c++) {
      const bx = c * bw + off;
      const by = r * 64;
      const b = rng.int(52, 86);
      const w = rng.int(-3, 9);
      wlCol.ctx.fillStyle = `rgb(${b + w},${b + 3},${b + 15})`;
      wlCol.ctx.fillRect(bx + 3, by + 3, bw - 6, 58);
      wlCol.ctx.fillStyle = 'rgba(225,215,198,0.09)';
      wlCol.ctx.fillRect(bx + 3, by + 3, bw - 6, 7);
      const bv = rng.int(162, 238);
      wlBmp.ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      wlBmp.ctx.fillRect(bx + 3, by + 3, bw - 6, 58);
    }
  }
  wlCol.ctx.fillStyle = '#9c7c48';
  wlCol.ctx.fillRect(0, 312, 512, 10);
  wlCol.ctx.fillStyle = '#4f5d74';
  wlCol.ctx.fillRect(0, 322, 512, 14);
  wlCol.ctx.fillStyle = '#222836';
  wlCol.ctx.fillRect(0, 336, 512, 176);

  // 5. Aged Oak Wood
  const wd = makeCanvas(256);
  wd.ctx.fillStyle = '#56351c';
  wd.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    wd.ctx.fillStyle = rng.chance(0.5) ? 'rgba(26,14,5,0.34)' : 'rgba(138,94,52,0.24)';
    wd.ctx.fillRect(0, (i / 60) * 256, 256, rng.range(2, 6));
  }

  // 6. Arcane Rune Circle Decal
  const rn = makeCanvas(512);
  rn.ctx.translate(256, 256);
  rn.ctx.strokeStyle = '#5bf7e4';
  rn.ctx.lineWidth = 8;
  rn.ctx.beginPath();
  rn.ctx.arc(0, 0, 212, 0, Math.PI * 2);
  rn.ctx.stroke();
  rn.ctx.strokeStyle = '#f4ca6c';
  rn.ctx.lineWidth = 4;
  rn.ctx.beginPath();
  rn.ctx.arc(0, 0, 176, 0, Math.PI * 2);
  rn.ctx.stroke();
  rn.ctx.strokeStyle = '#75fff0';
  rn.ctx.lineWidth = 5;
  for (let k = 0; k < 2; k++) {
    rn.ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i * Math.PI) / 2 + k * (Math.PI / 4);
      if (i === 0) rn.ctx.moveTo(Math.cos(a) * 170, Math.sin(a) * 170);
      else rn.ctx.lineTo(Math.cos(a) * 170, Math.sin(a) * 170);
    }
    rn.ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    rn.ctx.save();
    rn.ctx.rotate(a);
    rn.ctx.fillStyle = i % 2 === 0 ? '#a8fff5' : '#ffd87a';
    rn.ctx.fillRect(-4, -202, 8, 18);
    rn.ctx.restore();
  }

  // 7. Frayed Heraldic Burgundy Banner (alpha-cutout bottom fringe!)
  const bn = makeCanvas(256, 384);
  bn.ctx.fillStyle = '#681525';
  bn.ctx.beginPath();
  bn.ctx.moveTo(8, 0);
  bn.ctx.lineTo(248, 0);
  bn.ctx.lineTo(248, 308);
  bn.ctx.lineTo(212, 378);
  bn.ctx.lineTo(174, 316);
  bn.ctx.lineTo(128, 382);
  bn.ctx.lineTo(84, 322);
  bn.ctx.lineTo(42, 376);
  bn.ctx.lineTo(8, 304);
  bn.ctx.closePath();
  bn.ctx.fill();
  bn.ctx.strokeStyle = '#e7be62';
  bn.ctx.lineWidth = 10;
  bn.ctx.strokeRect(24, 18, 208, 276);
  bn.ctx.fillStyle = '#f2ca6b';
  bn.ctx.beginPath();
  bn.ctx.moveTo(128, 66);
  bn.ctx.lineTo(150, 126);
  bn.ctx.lineTo(198, 146);
  bn.ctx.lineTo(150, 166);
  bn.ctx.lineTo(128, 228);
  bn.ctx.lineTo(106, 166);
  bn.ctx.lineTo(58, 146);
  bn.ctx.lineTo(106, 126);
  bn.ctx.closePath();
  bn.ctx.fill();

  // 8. Pointed Gothic Stained-Glass Lancet Window (alpha arch cutout + dark tracery + rose medallion!)
  const win = makeCanvas(256, 512);
  const wctx = win.ctx;
  wctx.save();
  wctx.beginPath();
  wctx.moveTo(14, 504);
  wctx.lineTo(14, 198);
  wctx.quadraticCurveTo(14, 62, 128, 14);
  wctx.quadraticCurveTo(242, 62, 242, 198);
  wctx.lineTo(242, 504);
  wctx.closePath();
  wctx.clip();

  const wgrad = wctx.createLinearGradient(0, 16, 0, 504);
  wgrad.addColorStop(0, '#9ad4ff');
  wgrad.addColorStop(0.26, '#3f76c4');
  wgrad.addColorStop(0.62, '#1d3c74');
  wgrad.addColorStop(1, '#0e1d3c');
  wctx.fillStyle = wgrad;
  wctx.fillRect(0, 0, 256, 512);

  // Jewel-toned ruby/amber diamond lead panes
  wctx.strokeStyle = 'rgba(12,18,28,0.88)';
  wctx.lineWidth = 3;
  for (let y = 160; y < 520; y += 36) {
    wctx.beginPath();
    wctx.moveTo(0, y);
    wctx.lineTo(256, y + 58);
    wctx.moveTo(256, y);
    wctx.lineTo(0, y + 58);
    wctx.stroke();
  }
  wctx.fillStyle = 'rgba(226,158,64,0.42)';
  wctx.fillRect(108, 220, 40, 260);
  wctx.fillStyle = 'rgba(68,224,210,0.28)';
  wctx.fillRect(36, 232, 34, 240);
  wctx.fillRect(186, 232, 34, 240);

  // Rose medallion + petal tracery inside upper pointed arch
  wctx.strokeStyle = '#121824';
  wctx.lineWidth = 10;
  wctx.beginPath();
  wctx.arc(128, 128, 56, 0, Math.PI * 2);
  wctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    wctx.fillStyle = i % 2 === 0 ? 'rgba(255,204,96,0.72)' : 'rgba(92,235,230,0.62)';
    wctx.beginPath();
    wctx.arc(128 + Math.cos(a) * 32, 128 + Math.sin(a) * 32, 13, 0, Math.PI * 2);
    wctx.fill();
  }
  wctx.fillStyle = '#fff0bc';
  wctx.beginPath();
  wctx.arc(128, 128, 14, 0, Math.PI * 2);
  wctx.fill();

  // Twin pointed sub-lancet stone mullions
  wctx.strokeStyle = '#121822';
  wctx.lineWidth = 12;
  wctx.beginPath();
  wctx.moveTo(128, 184);
  wctx.lineTo(128, 504);
  wctx.moveTo(14, 294);
  wctx.lineTo(242, 294);
  wctx.stroke();
  wctx.restore();

  // Outer carved arch stone frame stroke
  wctx.strokeStyle = '#4e5a70';
  wctx.lineWidth = 12;
  wctx.beginPath();
  wctx.moveTo(14, 504);
  wctx.lineTo(14, 198);
  wctx.quadraticCurveTo(14, 62, 128, 14);
  wctx.quadraticCurveTo(242, 62, 242, 198);
  wctx.lineTo(242, 504);
  wctx.closePath();
  wctx.stroke();

  // 9. Soft Radial Glow Sprite + Slash Arc + Danger Ring + Carpet
  const glow = makeCanvas(128);
  const ggrad = glow.ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  ggrad.addColorStop(0, 'rgba(255,252,235,1)');
  ggrad.addColorStop(0.28, 'rgba(255,212,130,0.72)');
  ggrad.addColorStop(0.65, 'rgba(255,144,48,0.18)');
  ggrad.addColorStop(1, 'rgba(0,0,0,0)');
  glow.ctx.fillStyle = ggrad;
  glow.ctx.fillRect(0, 0, 128, 128);

  const sl = makeCanvas(256);
  sl.ctx.translate(128, 128);
  const arcGrad = sl.ctx.createRadialGradient(0, 0, 74, 0, 0, 124);
  arcGrad.addColorStop(0, 'rgba(56,230,224,0)');
  arcGrad.addColorStop(0.45, 'rgba(72,240,234,0.22)');
  arcGrad.addColorStop(0.84, 'rgba(180,252,255,0.9)');
  arcGrad.addColorStop(0.95, 'rgba(255,244,195,0.96)');
  arcGrad.addColorStop(1, 'rgba(255,220,145,0)');
  sl.ctx.fillStyle = arcGrad;
  sl.ctx.beginPath();
  sl.ctx.arc(0, 0, 124, -1.04, 1.04);
  sl.ctx.arc(0, 0, 74, 1.04, -1.04, true);
  sl.ctx.closePath();
  sl.ctx.fill();

  const rug = makeCanvas(256, 512);
  rug.ctx.fillStyle = '#56111e';
  rug.ctx.fillRect(0, 0, 256, 512);
  rug.ctx.fillStyle = '#781c2c';
  rug.ctx.fillRect(28, 0, 200, 512);
  rug.ctx.strokeStyle = '#dfb158';
  rug.ctx.lineWidth = 10;
  rug.ctx.strokeRect(20, 0, 216, 512);
  rug.ctx.strokeStyle = 'rgba(244,205,120,0.48)';
  rug.ctx.lineWidth = 3;
  for (let y = 64; y < 512; y += 128) {
    rug.ctx.beginPath();
    rug.ctx.moveTo(128, y - 36);
    rug.ctx.lineTo(174, y);
    rug.ctx.lineTo(128, y + 36);
    rug.ctx.lineTo(82, y);
    rug.ctx.closePath();
    rug.ctx.stroke();
  }

  const tr = makeCanvas(256);
  tr.ctx.translate(128, 128);
  const tgrad = tr.ctx.createRadialGradient(0, 0, 48, 0, 0, 124);
  tgrad.addColorStop(0, 'rgba(255,68,22,0)');
  tgrad.addColorStop(0.7, 'rgba(255,74,24,0.3)');
  tgrad.addColorStop(0.92, 'rgba(255,148,54,0.88)');
  tgrad.addColorStop(1, 'rgba(255,52,20,0)');
  tr.ctx.fillStyle = tgrad;
  tr.ctx.beginPath();
  tr.ctx.arc(0, 0, 124, 0, Math.PI * 2);
  tr.ctx.fill();
  tr.ctx.strokeStyle = 'rgba(255,198,92,0.9)';
  tr.ctx.lineWidth = 4;
  tr.ctx.setLineDash([14, 10]);
  tr.ctx.beginPath();
  tr.ctx.arc(0, 0, 108, 0, Math.PI * 2);
  tr.ctx.stroke();

  return {
    floorMap: finalizeTex(fsCol.canvas, 1, 1, true),
    floorBump: finalizeTex(fsBmp.canvas, 1, 1, false),
    floorRough: finalizeTex(fsRgh.canvas, 1, 1, false),
    vaultFloor: finalizeTex(vf.canvas, 1, 1, true),
    pillarMap: finalizeTex(plCol.canvas, 1, 1, true),
    pillarBump: finalizeTex(plBmp.canvas, 1, 1, false),
    pillarRough: finalizeTex(plRgh.canvas, 1, 1, false),
    wallMap: finalizeTex(wlCol.canvas, 1, 1, true),
    wallBump: finalizeTex(wlBmp.canvas, 1, 1, false),
    woodMap: finalizeTex(wd.canvas, 1, 1, true),
    runeMap: finalizeTex(rn.canvas, 1, 1, true),
    bannerMap: finalizeTex(bn.canvas, 1, 1, true),
    windowMap: finalizeTex(win.canvas, 1, 1, true),
    glowMap: finalizeTex(glow.canvas, 1, 1, true),
    slashMap: finalizeTex(sl.canvas, 1, 1, true),
    carpetMap: finalizeTex(rug.canvas, 1, 2, true),
    dangerMap: finalizeTex(tr.canvas, 1, 1, true),
  };
}
