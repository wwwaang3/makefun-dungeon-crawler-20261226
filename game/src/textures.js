// Procedural canvas PBR texture factory (stone, vault, wood, rune, banner, stained glass, slash arc, glow).
import * as THREE from '../vendor/three.module.min.js';
import { createRng } from './rng.js';

function makeCanvas(size = 256, height = size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createTextures(seed = 101) {
  const rng = createRng(seed);

  // 1. Carved Gothic Flagstones (rich cool slate-indigo + damp specular puddle sheen)
  const fsCol = makeCanvas(512);
  const fsBmp = makeCanvas(512);
  const fsRgh = makeCanvas(512);
  fsCol.ctx.fillStyle = '#181e28';
  fsCol.ctx.fillRect(0, 0, 512, 512);
  fsBmp.ctx.fillStyle = '#1c1c1c';
  fsBmp.ctx.fillRect(0, 0, 512, 512);
  fsRgh.ctx.fillStyle = '#cfcfcf';
  fsRgh.ctx.fillRect(0, 0, 512, 512);

  const cw = 128;
  const ch = 128;
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let c = -1; c <= 4; c++) {
      const x = c * cw + off;
      const y = r * ch;
      const v = rng.int(54, 88);
      fsCol.ctx.fillStyle = `rgb(${v},${v + rng.int(5, 11)},${v + rng.int(14, 24)})`;
      fsCol.ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      fsCol.ctx.strokeStyle = 'rgba(182,202,232,0.18)';
      fsCol.ctx.lineWidth = 2;
      fsCol.ctx.strokeRect(x + 7, y + 7, cw - 14, ch - 14);
      for (let s = 0; s < 30; s++) {
        const px = x + 8 + rng.next() * (cw - 16);
        const py = y + 8 + rng.next() * (ch - 16);
        fsCol.ctx.fillStyle = rng.chance(0.5) ? 'rgba(14,18,26,0.2)' : 'rgba(155,175,205,0.14)';
        fsCol.ctx.beginPath();
        fsCol.ctx.arc(px, py, rng.range(1.2, 4.2), 0, Math.PI * 2);
        fsCol.ctx.fill();
      }
      if (rng.chance(0.35)) {
        fsCol.ctx.fillStyle = 'rgba(48,74,58,0.28)';
        fsCol.ctx.fillRect(x + 4, y + 4, rng.range(24, 62), rng.range(6, 14));
      }
      const rgh = rng.int(55, 150);
      fsRgh.ctx.fillStyle = `rgb(${rgh},${rgh},${rgh})`;
      fsRgh.ctx.fillRect(x + 5, y + 5, cw - 10, ch - 10);
      const bmp = rng.int(168, 238);
      fsBmp.ctx.fillStyle = `rgb(${bmp},${bmp},${bmp})`;
      fsBmp.ctx.fillRect(x + 5, y + 5, cw - 10, ch - 10);
    }
  }

  // 2. Reliquary Vault Floor (obsidian slate + engraved antique gold inlay)
  const vf = makeCanvas(256);
  vf.ctx.fillStyle = '#1b2330';
  vf.ctx.fillRect(0, 0, 256, 256);
  vf.ctx.fillStyle = '#283244';
  vf.ctx.beginPath();
  vf.ctx.moveTo(128, 12);
  vf.ctx.lineTo(244, 128);
  vf.ctx.lineTo(128, 244);
  vf.ctx.lineTo(12, 128);
  vf.ctx.closePath();
  vf.ctx.fill();
  vf.ctx.strokeStyle = '#d4a64e';
  vf.ctx.lineWidth = 5;
  vf.ctx.stroke();
  vf.ctx.strokeStyle = 'rgba(84,240,220,0.38)';
  vf.ctx.lineWidth = 2;
  vf.ctx.strokeRect(20, 20, 216, 216);

  // 3. Ashlar Gothic Masonry Wall (chiseled courses + dado molding)
  const wlCol = makeCanvas(512);
  const wlBmp = makeCanvas(512);
  wlCol.ctx.fillStyle = '#1e2330';
  wlCol.ctx.fillRect(0, 0, 512, 512);
  wlBmp.ctx.fillStyle = '#202020';
  wlBmp.ctx.fillRect(0, 0, 512, 512);
  const chWall = 64;
  for (let r = 0; r < 8; r++) {
    const num = r === 0 || r === 7 ? 2 : 4;
    const bw = 512 / num;
    const off = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= num; c++) {
      const bx = c * bw + off;
      const by = r * chWall;
      const b = rng.int(58, 92);
      const w = rng.int(-3, 9);
      wlCol.ctx.fillStyle = `rgb(${b + w},${b + 3},${b + 15})`;
      wlCol.ctx.fillRect(bx + 3, by + 3, bw - 6, chWall - 6);
      wlCol.ctx.fillStyle = 'rgba(225,215,198,0.09)';
      wlCol.ctx.fillRect(bx + 3, by + 3, bw - 6, 7);
      const bv = rng.int(165, 240);
      wlBmp.ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      wlBmp.ctx.fillRect(bx + 3, by + 3, bw - 6, chWall - 6);
    }
  }
  wlCol.ctx.fillStyle = '#997c4c';
  wlCol.ctx.fillRect(0, 312, 512, 10);
  wlCol.ctx.fillStyle = '#4f5c72';
  wlCol.ctx.fillRect(0, 322, 512, 14);
  wlCol.ctx.fillStyle = '#282f3e';
  wlCol.ctx.fillRect(0, 336, 512, 176);

  // 4. Aged Oak Wood
  const wd = makeCanvas(256);
  wd.ctx.fillStyle = '#5a381f';
  wd.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    wd.ctx.fillStyle = rng.chance(0.5) ? 'rgba(28,15,6,0.32)' : 'rgba(136,92,50,0.22)';
    wd.ctx.fillRect(0, (i / 60) * 256, 256, rng.range(2, 6));
  }
  wd.ctx.strokeStyle = '#24150a';
  wd.ctx.lineWidth = 3;
  for (let p = 64; p < 256; p += 64) {
    wd.ctx.beginPath();
    wd.ctx.moveTo(0, p);
    wd.ctx.lineTo(256, p);
    wd.ctx.stroke();
  }

  // 5. Arcane Rune Circle Decal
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
      const px = Math.cos(a) * 170;
      const py = Math.sin(a) * 170;
      if (i === 0) rn.ctx.moveTo(px, py);
      else rn.ctx.lineTo(px, py);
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

  // 6. Tattered Burgundy Heraldic Banner
  const bn = makeCanvas(256, 384);
  bn.ctx.fillStyle = '#6f1829';
  bn.ctx.fillRect(0, 0, 256, 320);
  bn.ctx.beginPath();
  bn.ctx.moveTo(0, 320);
  bn.ctx.lineTo(64, 378);
  bn.ctx.lineTo(128, 336);
  bn.ctx.lineTo(192, 380);
  bn.ctx.lineTo(256, 316);
  bn.ctx.closePath();
  bn.ctx.fill();
  bn.ctx.strokeStyle = '#e5bc62';
  bn.ctx.lineWidth = 10;
  bn.ctx.strokeRect(20, 14, 216, 286);
  bn.ctx.fillStyle = '#f2ca6b';
  bn.ctx.beginPath();
  bn.ctx.moveTo(128, 66);
  bn.ctx.lineTo(148, 128);
  bn.ctx.lineTo(198, 146);
  bn.ctx.lineTo(148, 164);
  bn.ctx.lineTo(128, 226);
  bn.ctx.lineTo(108, 164);
  bn.ctx.lineTo(58, 146);
  bn.ctx.lineTo(108, 128);
  bn.ctx.closePath();
  bn.ctx.fill();

  // 7. Gothic Stained-Glass Lancet Window
  const win = makeCanvas(256, 512);
  const wgrad = win.ctx.createLinearGradient(0, 0, 0, 512);
  wgrad.addColorStop(0, '#a8dcff');
  wgrad.addColorStop(0.35, '#4b86d6');
  wgrad.addColorStop(0.75, '#254a8a');
  wgrad.addColorStop(1, '#122244');
  win.ctx.fillStyle = wgrad;
  win.ctx.fillRect(0, 0, 256, 512);
  win.ctx.strokeStyle = '#1c2432';
  win.ctx.lineWidth = 10;
  win.ctx.beginPath();
  win.ctx.arc(128, 118, 66, 0, Math.PI * 2);
  win.ctx.stroke();
  win.ctx.fillStyle = 'rgba(255,212,118,0.58)';
  win.ctx.beginPath();
  win.ctx.arc(128, 118, 22, 0, Math.PI * 2);
  win.ctx.fill();
  win.ctx.strokeStyle = '#141a24';
  win.ctx.lineWidth = 8;
  win.ctx.beginPath();
  win.ctx.moveTo(128, 184);
  win.ctx.lineTo(128, 512);
  win.ctx.stroke();
  win.ctx.lineWidth = 3;
  for (let y = 180; y < 512; y += 44) {
    win.ctx.beginPath();
    win.ctx.moveTo(0, y);
    win.ctx.lineTo(256, y + 64);
    win.ctx.moveTo(256, y);
    win.ctx.lineTo(0, y + 64);
    win.ctx.stroke();
  }
  win.ctx.strokeStyle = '#626d82';
  win.ctx.lineWidth = 18;
  win.ctx.strokeRect(9, 9, 238, 494);

  // 8. Soft Radial Glow Sprite (dust motes, brazier halos, sparks)
  const glow = makeCanvas(128);
  const ggrad = glow.ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  ggrad.addColorStop(0, 'rgba(255,252,235,1)');
  ggrad.addColorStop(0.28, 'rgba(255,214,132,0.72)');
  ggrad.addColorStop(0.65, 'rgba(255,148,54,0.18)');
  ggrad.addColorStop(1, 'rgba(0,0,0,0)');
  glow.ctx.fillStyle = ggrad;
  glow.ctx.fillRect(0, 0, 128, 128);

  // 9. Tapered Energy Slash Arc Texture (crisp blade crescent!)
  const sl = makeCanvas(256, 256);
  sl.ctx.translate(128, 128);
  const arcGrad = sl.ctx.createRadialGradient(0, 0, 74, 0, 0, 124);
  arcGrad.addColorStop(0, 'rgba(56,230,224,0)');
  arcGrad.addColorStop(0.45, 'rgba(72,240,234,0.22)');
  arcGrad.addColorStop(0.84, 'rgba(180,252,255,0.88)');
  arcGrad.addColorStop(0.95, 'rgba(255,244,195,0.95)');
  arcGrad.addColorStop(1, 'rgba(255,220,145,0)');
  sl.ctx.fillStyle = arcGrad;
  sl.ctx.beginPath();
  sl.ctx.arc(0, 0, 124, -1.02, 1.02);
  sl.ctx.arc(0, 0, 74, 1.02, -1.02, true);
  sl.ctx.closePath();
  sl.ctx.fill();

  // 10. Crimson & Gold Cathedral Carpet Runner
  const rug = makeCanvas(256, 512);
  rug.ctx.fillStyle = '#5e1422';
  rug.ctx.fillRect(0, 0, 256, 512);
  rug.ctx.fillStyle = '#7e1f30';
  rug.ctx.fillRect(28, 0, 200, 512);
  rug.ctx.strokeStyle = '#dfb158';
  rug.ctx.lineWidth = 10;
  rug.ctx.strokeRect(20, 0, 216, 512);
  rug.ctx.strokeStyle = 'rgba(244,205,120,0.45)';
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

  // 11. Molten Boss Telegraph Danger Ring
  const tr = makeCanvas(256);
  tr.ctx.translate(128, 128);
  const tgrad = tr.ctx.createRadialGradient(0, 0, 48, 0, 0, 124);
  tgrad.addColorStop(0, 'rgba(255,68,22,0)');
  tgrad.addColorStop(0.7, 'rgba(255,74,24,0.28)');
  tgrad.addColorStop(0.92, 'rgba(255,148,54,0.85)');
  tgrad.addColorStop(1, 'rgba(255,52,20,0)');
  tr.ctx.fillStyle = tgrad;
  tr.ctx.beginPath();
  tr.ctx.arc(0, 0, 124, 0, Math.PI * 2);
  tr.ctx.fill();
  tr.ctx.strokeStyle = 'rgba(255,198,92,0.88)';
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
