// Procedural PBR canvas textures: wet flagstones, veined marble, fluted stone, wisp tatters, rose glass, molten rune.
import * as THREE from '../vendor/three.module.min.js';
import { createRng } from './rng.js';

const mk = (w = 256, h = w) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, x: c.getContext('2d') };
};
const fin = (c, col = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = col ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
};

export function createTextures(seed = 101) {
  const rng = createRng(seed);

  // 1. Dark Wet-Slate Flagstones (deep mortar + glossy puddle specular contrast)
  const fC = mk(512), fB = mk(512), fR = mk(512);
  fC.x.fillStyle = '#0c1018'; fC.x.fillRect(0, 0, 512, 512);
  fB.x.fillStyle = '#141414'; fB.x.fillRect(0, 0, 512, 512);
  fR.x.fillStyle = '#dcdcdc'; fR.x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let k = -1; k <= 4; k++) {
      const px = k * 128 + off, py = r * 128;
      const v = rng.int(62, 98);
      fC.x.fillStyle = `rgb(${v},${v + rng.int(4, 11)},${v + rng.int(14, 24)})`;
      fC.x.fillRect(px + 4, py + 4, 120, 120);
      fC.x.strokeStyle = 'rgba(170,192,225,0.16)'; fC.x.lineWidth = 2;
      fC.x.strokeRect(px + 8, py + 8, 112, 112);
      for (let s = 0; s < 28; s++) {
        fC.x.fillStyle = rng.chance(0.55) ? 'rgba(6,9,14,0.32)' : 'rgba(145,168,200,0.14)';
        fC.x.beginPath(); fC.x.arc(px + 8 + rng.next() * 112, py + 8 + rng.next() * 112, rng.range(1.4, 4.5), 0, Math.PI * 2); fC.x.fill();
      }
      if (rng.chance(0.42)) {
        fC.x.fillStyle = 'rgba(30,52,38,0.42)';
        fC.x.fillRect(px + 4, py + 4, rng.range(24, 68), rng.range(6, 15));
      }
      // Dramatic damp stone sheen puddles
      const rg = rng.chance(0.45) ? rng.int(22, 58) : rng.int(115, 175);
      fR.x.fillStyle = `rgb(${rg},${rg},${rg})`; fR.x.fillRect(px + 6, py + 6, 116, 116);
      const bm = rng.int(165, 245);
      fB.x.fillStyle = `rgb(${bm},${bm},${bm})`; fB.x.fillRect(px + 5, py + 5, 118, 118);
      if (rng.chance(0.5)) {
        const cx = px + rng.range(18, 108), cy = py + rng.range(18, 108);
        fC.x.strokeStyle = 'rgba(5,7,12,0.58)'; fB.x.strokeStyle = '#1f1f1f';
        fC.x.lineWidth = 1.6; fB.x.lineWidth = 2.5;
        fC.x.beginPath(); fC.x.moveTo(cx, cy); fC.x.lineTo(cx + rng.range(-28, 28), cy + rng.range(-24, 24)); fC.x.stroke();
        fB.x.beginPath(); fB.x.moveTo(cx, cy); fB.x.lineTo(cx + rng.range(-28, 28), cy + rng.range(-24, 24)); fB.x.stroke();
      }
    }
  }

  // 2. Veined Obsidian & Gold-Inlay Sanctuary Marble (Vault!)
  const vf = mk(512), vR = mk(512);
  vf.x.fillStyle = '#0f141f'; vf.x.fillRect(0, 0, 512, 512);
  vR.x.fillStyle = '#363636'; vR.x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    vf.x.strokeStyle = i % 3 === 0 ? 'rgba(218,176,94,0.22)' : 'rgba(92,130,175,0.18)';
    vf.x.lineWidth = rng.range(1, 3.2);
    vf.x.beginPath();
    let vx = rng.range(0, 512), vy = 0;
    vf.x.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) { vx += rng.range(-48, 48); vy += 90; vf.x.lineTo(vx, vy); }
    vf.x.stroke();
  }
  vf.x.strokeStyle = '#d9ac52'; vf.x.lineWidth = 8; vf.x.strokeRect(18, 18, 476, 476);
  vf.x.beginPath(); vf.x.moveTo(256, 22); vf.x.lineTo(490, 256); vf.x.lineTo(256, 490); vf.x.lineTo(22, 256); vf.x.closePath();
  vf.x.fillStyle = 'rgba(24,36,54,0.55)'; vf.x.fill(); vf.x.stroke();
  vf.x.strokeStyle = 'rgba(72,240,218,0.45)'; vf.x.lineWidth = 3;
  vf.x.beginPath(); vf.x.arc(256, 256, 98, 0, Math.PI * 2); vf.x.stroke();

  // 3. Fluted Weathered Cathedral Column
  const pC = mk(256, 512), pB = mk(256, 512);
  for (let i = 0; i < 12; i++) {
    const px = i * (256 / 12), fw = 256 / 12;
    const gc = pC.x.createLinearGradient(px, 0, px + fw, 0);
    gc.addColorStop(0, '#9ba6ba'); gc.addColorStop(0.25, '#525c70'); gc.addColorStop(0.5, '#2f3748'); gc.addColorStop(0.75, '#546075'); gc.addColorStop(1, '#a2adc2');
    pC.x.fillStyle = gc; pC.x.fillRect(px, 0, fw + 0.5, 512);
    const gb = pB.x.createLinearGradient(px, 0, px + fw, 0);
    gb.addColorStop(0, '#f5f5f5'); gb.addColorStop(0.5, '#262626'); gb.addColorStop(1, '#f5f5f5');
    pB.x.fillStyle = gb; pB.x.fillRect(px, 0, fw + 0.5, 512);
  }
  for (let y = 96; y < 512; y += 128) {
    pC.x.fillStyle = 'rgba(10,13,20,0.7)'; pC.x.fillRect(0, y, 256, 5);
    pB.x.fillStyle = '#121212'; pB.x.fillRect(0, y, 256, 6);
  }

  // 4. Weathered Dark Ashlar Cathedral Wall with water-streak grime
  const wC = mk(512), wB = mk(512);
  wC.x.fillStyle = '#111520'; wC.x.fillRect(0, 0, 512, 512);
  wB.x.fillStyle = '#141414'; wB.x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const num = r === 0 || r === 7 ? 2 : 4, bw = 512 / num, off = (r % 2) * (bw * 0.5);
    for (let k = -1; k <= num; k++) {
      const bx = k * bw + off, by = r * 64, b = rng.int(60, 94), w = rng.int(-2, 9);
      wC.x.fillStyle = `rgb(${b + w},${b + 2},${b + 13})`; wC.x.fillRect(bx + 3, by + 3, bw - 6, 58);
      wC.x.fillStyle = 'rgba(210,198,176,0.08)'; wC.x.fillRect(bx + 3, by + 3, bw - 6, 6);
      const bv = rng.int(160, 240);
      wB.x.fillStyle = `rgb(${bv},${bv},${bv})`; wB.x.fillRect(bx + 3, by + 3, bw - 6, 58);
    }
  }
  const wg = wC.x.createLinearGradient(0, 340, 0, 512);
  wg.addColorStop(0, 'rgba(18,28,22,0)'); wg.addColorStop(1, 'rgba(14,22,18,0.68)');
  wC.x.fillStyle = wg; wC.x.fillRect(0, 340, 512, 172);
  wC.x.fillStyle = '#8b6f3e'; wC.x.fillRect(0, 310, 512, 10);
  wC.x.fillStyle = '#3d485c'; wC.x.fillRect(0, 320, 512, 14);

  // 5. Aged Oak Wood
  const wd = mk(256);
  wd.x.fillStyle = '#472814'; wd.x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 58; i++) {
    wd.x.fillStyle = rng.chance(0.5) ? 'rgba(18,9,3,0.38)' : 'rgba(128,84,42,0.22)';
    wd.x.fillRect(0, (i / 58) * 256, 256, rng.range(2, 6));
  }

  // 6. Arcane Rune Circle + Cracked Molten Boss Rune Floor
  const rn = mk(512);
  rn.x.translate(256, 256);
  rn.x.strokeStyle = '#5bf7e4'; rn.x.lineWidth = 9;
  rn.x.beginPath(); rn.x.arc(0, 0, 212, 0, Math.PI * 2); rn.x.stroke();
  rn.x.strokeStyle = '#f4ca6c'; rn.x.lineWidth = 4;
  rn.x.beginPath(); rn.x.arc(0, 0, 176, 0, Math.PI * 2); rn.x.stroke();
  rn.x.strokeStyle = '#75fff0'; rn.x.lineWidth = 5;
  for (let k = 0; k < 2; k++) {
    rn.x.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i * Math.PI) / 2 + k * (Math.PI / 4);
      i === 0 ? rn.x.moveTo(Math.cos(a) * 170, Math.sin(a) * 170) : rn.x.lineTo(Math.cos(a) * 170, Math.sin(a) * 170);
    }
    rn.x.stroke();
  }

  const lv = mk(512);
  lv.x.translate(256, 256);
  const lg = lv.x.createRadialGradient(0, 0, 24, 0, 0, 246);
  lg.addColorStop(0, 'rgba(255,156,42,0.58)'); lg.addColorStop(0.55, 'rgba(255,68,18,0.42)'); lg.addColorStop(0.88, 'rgba(255,122,36,0.75)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  lv.x.fillStyle = lg; lv.x.beginPath(); lv.x.arc(0, 0, 246, 0, Math.PI * 2); lv.x.fill();
  lv.x.strokeStyle = '#ffdf78'; lv.x.lineWidth = 7;
  lv.x.beginPath(); lv.x.arc(0, 0, 198, 0, Math.PI * 2); lv.x.stroke();
  lv.x.strokeStyle = '#ff9836'; lv.x.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    lv.x.beginPath(); lv.x.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
    lv.x.lineTo(Math.cos(a + 0.14) * 145, Math.sin(a + 0.14) * 145);
    lv.x.lineTo(Math.cos(a - 0.08) * 238, Math.sin(a - 0.08) * 238);
    lv.x.stroke();
  }

  // 7. Frayed Velvet Heraldic Banner
  const bn = mk(256, 384);
  bn.x.fillStyle = '#5c1120';
  bn.x.beginPath();
  bn.x.moveTo(10, 0); bn.x.lineTo(246, 0); bn.x.lineTo(246, 304); bn.x.lineTo(208, 378); bn.x.lineTo(170, 314);
  bn.x.lineTo(128, 382); bn.x.lineTo(86, 320); bn.x.lineTo(44, 376); bn.x.lineTo(10, 300); bn.x.closePath();
  bn.x.fill();
  bn.x.strokeStyle = '#e5b958'; bn.x.lineWidth = 10; bn.x.strokeRect(24, 18, 208, 272);
  bn.x.fillStyle = '#f2c868';
  bn.x.beginPath();
  bn.x.moveTo(128, 66); bn.x.lineTo(148, 128); bn.x.lineTo(196, 146); bn.x.lineTo(148, 166);
  bn.x.lineTo(128, 226); bn.x.lineTo(108, 166); bn.x.lineTo(60, 146); bn.x.lineTo(108, 128); bn.x.closePath();
  bn.x.fill();

  // 8. Pointed Stained-Glass Lancet Window + Grand Vault Rose Window!
  const win = mk(256, 512), wx = win.x;
  wx.save();
  wx.beginPath(); wx.moveTo(14, 504); wx.lineTo(14, 198); wx.quadraticCurveTo(14, 62, 128, 14);
  wx.quadraticCurveTo(242, 62, 242, 198); wx.lineTo(242, 504); wx.closePath(); wx.clip();
  const wgr = wx.createLinearGradient(0, 14, 0, 504);
  wgr.addColorStop(0, '#9dd6ff'); wgr.addColorStop(0.28, '#366bb8'); wgr.addColorStop(0.65, '#173062'); wgr.addColorStop(1, '#091228');
  wx.fillStyle = wgr; wx.fillRect(0, 0, 256, 512);
  wx.strokeStyle = 'rgba(8,12,22,0.9)'; wx.lineWidth = 3;
  for (let y = 160; y < 520; y += 36) {
    wx.beginPath(); wx.moveTo(0, y); wx.lineTo(256, y + 58); wx.moveTo(256, y); wx.lineTo(0, y + 58); wx.stroke();
  }
  wx.fillStyle = 'rgba(235,168,68,0.36)'; wx.fillRect(108, 218, 40, 265);
  wx.strokeStyle = '#0e131e'; wx.lineWidth = 11;
  wx.beginPath(); wx.arc(128, 128, 56, 0, Math.PI * 2); wx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    wx.fillStyle = i % 2 === 0 ? 'rgba(255,204,96,0.78)' : 'rgba(84,238,228,0.68)';
    wx.beginPath(); wx.arc(128 + Math.cos(a) * 32, 128 + Math.sin(a) * 32, 13, 0, Math.PI * 2); wx.fill();
  }
  wx.fillStyle = '#fff0bc'; wx.beginPath(); wx.arc(128, 128, 14, 0, Math.PI * 2); wx.fill();
  wx.beginPath(); wx.moveTo(128, 184); wx.lineTo(128, 504); wx.moveTo(14, 294); wx.lineTo(242, 294); wx.stroke();
  wx.restore();
  wx.strokeStyle = '#445066'; wx.lineWidth = 12;
  wx.beginPath(); wx.moveTo(14, 504); wx.lineTo(14, 198); wx.quadraticCurveTo(14, 62, 128, 14);
  wx.quadraticCurveTo(242, 62, 242, 198); wx.lineTo(242, 504); wx.closePath(); wx.stroke();

  const rose = mk(512), rx = rose.x;
  rx.translate(256, 256);
  const rg = rx.createRadialGradient(0, 0, 18, 0, 0, 240);
  rg.addColorStop(0, '#ffd87c'); rg.addColorStop(0.24, '#24a8b8'); rg.addColorStop(0.58, '#1b3f82'); rg.addColorStop(0.86, '#58162a'); rg.addColorStop(1, '#0b0e18');
  rx.fillStyle = rg; rx.beginPath(); rx.arc(0, 0, 240, 0, Math.PI * 2); rx.fill();
  rx.strokeStyle = '#0c1018'; rx.lineWidth = 18;
  rx.beginPath(); rx.arc(0, 0, 230, 0, Math.PI * 2); rx.stroke();
  rx.lineWidth = 12;
  rx.beginPath(); rx.arc(0, 0, 134, 0, Math.PI * 2); rx.stroke();
  rx.beginPath(); rx.arc(0, 0, 62, 0, Math.PI * 2); rx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rx.beginPath(); rx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); rx.lineTo(Math.cos(a) * 234, Math.sin(a) * 234); rx.stroke();
    rx.strokeStyle = 'rgba(235,190,104,0.22)'; rx.lineWidth = 3;
    rx.beginPath(); rx.arc(Math.cos(a + 0.26) * 182, Math.sin(a + 0.26) * 182, 22, 0, Math.PI * 2); rx.stroke();
    rx.strokeStyle = '#0c1018'; rx.lineWidth = 12;
    rx.fillStyle = i % 2 === 0 ? 'rgba(235,168,62,0.52)' : 'rgba(54,198,210,0.45)';
    rx.beginPath(); rx.arc(Math.cos(a + 0.26) * 182, Math.sin(a + 0.26) * 182, 18, 0, Math.PI * 2); rx.fill();
  }

  // Soft vertical-gradient god-ray texture (eliminates razor-hard cone edges!)
  const bm = mk(128, 256);
  const bg = bm.x.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, 'rgba(255,255,255,0.85)');
  bg.addColorStop(0.55, 'rgba(255,255,255,0.26)');
  bg.addColorStop(1, 'rgba(255,255,255,0)');
  bm.x.fillStyle = bg; bm.x.fillRect(0, 0, 128, 256);

  // 9. Spectral Wisp Cloak Alpha Texture + Soft Glow + Slash + Carpet
  const wp = mk(128, 256), wpx = wp.x;
  const wpg = wpx.createLinearGradient(0, 0, 0, 256);
  wpg.addColorStop(0, 'rgba(26,96,128,0.95)'); wpg.addColorStop(0.45, 'rgba(38,148,176,0.72)'); wpg.addColorStop(0.8, 'rgba(84,242,226,0.34)'); wpg.addColorStop(1, 'rgba(0,0,0,0)');
  wpx.fillStyle = wpg;
  wpx.beginPath();
  wpx.moveTo(10, 0); wpx.lineTo(118, 0); wpx.lineTo(126, 240);
  wpx.lineTo(96, 178); wpx.lineTo(66, 254); wpx.lineTo(36, 186); wpx.lineTo(4, 244); wpx.closePath();
  wpx.fill();

  const gl = mk(128);
  const ggr = gl.x.createRadialGradient(64, 64, 2, 64, 64, 62);
  ggr.addColorStop(0, 'rgba(255,252,235,1)'); ggr.addColorStop(0.28, 'rgba(255,204,116,0.72)'); ggr.addColorStop(0.65, 'rgba(255,134,42,0.18)'); ggr.addColorStop(1, 'rgba(0,0,0,0)');
  gl.x.fillStyle = ggr; gl.x.fillRect(0, 0, 128, 128);

  const sl = mk(256); sl.x.translate(128, 128);
  const sg = sl.x.createRadialGradient(0, 0, 68, 0, 0, 124);
  sg.addColorStop(0, 'rgba(255,168,56,0)'); sg.addColorStop(0.45, 'rgba(255,188,78,0.28)');
  sg.addColorStop(0.76, 'rgba(84,246,236,0.68)'); sg.addColorStop(0.92, 'rgba(235,255,255,0.98)'); sg.addColorStop(1, 'rgba(255,220,145,0)');
  sl.x.fillStyle = sg;
  sl.x.beginPath(); sl.x.arc(0, 0, 124, -1.12, 1.12); sl.x.arc(0, 0, 68, 1.12, -1.12, true); sl.x.closePath(); sl.x.fill();

  const rug = mk(256, 512);
  rug.x.fillStyle = '#480d18'; rug.x.fillRect(0, 0, 256, 512);
  rug.x.fillStyle = '#6e1624'; rug.x.fillRect(28, 0, 200, 512);
  rug.x.strokeStyle = '#d9a84c'; rug.x.lineWidth = 10; rug.x.strokeRect(20, 0, 216, 512);
  rug.x.strokeStyle = 'rgba(242,202,114,0.45)'; rug.x.lineWidth = 3;
  for (let y = 64; y < 512; y += 128) {
    rug.x.beginPath(); rug.x.moveTo(128, y - 36); rug.x.lineTo(174, y); rug.x.lineTo(128, y + 36); rug.x.lineTo(82, y); rug.x.closePath(); rug.x.stroke();
  }

  return {
    floorMap: fin(fC.c), floorBump: fin(fB.c, false), floorRough: fin(fR.c, false),
    vaultFloor: fin(vf.c), vaultRough: fin(vR.c, false),
    pillarMap: fin(pC.c), pillarBump: fin(pB.c, false),
    wallMap: fin(wC.c), wallBump: fin(wB.c, false),
    woodMap: fin(wd.c), runeMap: fin(rn.c), lavaRuneMap: fin(lv.c),
    bannerMap: fin(bn.c), windowMap: fin(win.c), roseMap: fin(rose.c),
    wispMap: fin(wp.c), glowMap: fin(gl.c), slashMap: fin(sl.c), carpetMap: fin(rug.c), beamMap: fin(bm.c),
  };
}
