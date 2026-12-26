// Sculpted dark-fantasy Three.js geometry: LatheGeometry armor, reaper wraiths, cathedral boss, shattered bell, vault dais.
import * as THREE from '../vendor/three.module.min.js';

const lathe = (pts, seg = 12) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const glowSp = (tex, col, y, sx, sy = sx, op = 0.58) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.position.y = y; s.scale.set(sx, sy, 1);
  return s;
};
const kiteShape = (w = 0.34, h = 0.52) => {
  const s = new THREE.Shape();
  s.moveTo(-w, h); s.lineTo(w, h); s.lineTo(w * 0.9, -h * 0.08);
  s.quadraticCurveTo(w * 0.5, -h * 0.74, 0, -h);
  s.quadraticCurveTo(-w * 0.5, -h * 0.74, -w * 0.9, -h * 0.08);
  s.closePath(); return s;
};

function makeFlame(col = 0xff8f28, sc = 1.0) {
  const g = new THREE.Group();
  const m1 = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const m2 = new THREE.MeshBasicMaterial({ color: 0xffd160, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  const m3 = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  for (const [x, y, z, r, h, rx, rz, m] of [
    [0, 0.4, 0, 0.24, 0.92, 0, 0, m1],
    [-0.12, 0.3, 0.06, 0.16, 0.64, 0.22, 0.15, m2],
    [0.12, 0.32, -0.05, 0.15, 0.62, -0.2, -0.14, m2],
    [0, 0.24, 0, 0.1, 0.44, 0, 0, m3],
  ]) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), m);
    t.position.set(x, y, z); t.rotation.set(rx, 0, rz); g.add(t);
  }
  g.scale.setScalar(sc); return g;
}

function makeBell(mats, sc = 1.0) {
  const g = new THREE.Group();
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), mats.darkIron);
  ch.position.y = 0.22;
  const body = new THREE.Mesh(lathe([[0.05, 0.28], [0.16, 0.22], [0.22, 0.0], [0.34, -0.26], [0.4, -0.34]], 14), mats.bronze);
  body.castShadow = true;
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), mats.darkIron);
  clap.position.y = -0.34;
  g.add(ch, body, clap); g.scale.setScalar(sc); return g;
}

function makeCurvedCape(mat, wTop = 0.72, wBot = 1.24, len = 1.55) {
  const geo = new THREE.PlaneGeometry(1, len, 6, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = 0.5 - pos.getY(i) / len;
    const x = pos.getX(i) * (wTop + (wBot - wTop) * v);
    const z = -Math.pow(v, 1.35) * 0.42 + Math.sin(pos.getX(i) * 8) * 0.06 * v;
    pos.setXYZ(i, x, -v * len, z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

export function buildMaterials(tex) {
  return {
    floor: new THREE.MeshStandardMaterial({ map: tex.floorMap, bumpMap: tex.floorBump, bumpScale: 0.1, roughnessMap: tex.floorRough, roughness: 0.54, metalness: 0.24 }),
    vaultFloor: new THREE.MeshStandardMaterial({ map: tex.vaultFloor, bumpMap: tex.floorBump, bumpScale: 0.06, roughnessMap: tex.vaultRough, roughness: 0.3, metalness: 0.52 }),
    wall: new THREE.MeshStandardMaterial({ map: tex.wallMap, bumpMap: tex.wallBump, bumpScale: 0.15, roughness: 0.82, metalness: 0.08 }),
    pillar: new THREE.MeshStandardMaterial({ color: 0x677286, bumpMap: tex.wallBump, bumpScale: 0.09, roughness: 0.64, metalness: 0.14 }),
    fluted: new THREE.MeshStandardMaterial({ map: tex.pillarMap, bumpMap: tex.pillarBump, bumpScale: 0.16, roughness: 0.56, metalness: 0.14 }),
    darkIron: new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.34, metalness: 0.88 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x7a5c32, roughness: 0.42, metalness: 0.86, emissive: 0x221404, emissiveIntensity: 0.22 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xbacbe2, roughness: 0.2, metalness: 0.92 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf4c45a, roughness: 0.2, metalness: 0.9, emissive: 0x6b4508, emissiveIntensity: 0.52 }),
    wood: new THREE.MeshStandardMaterial({ map: tex.woodMap, roughness: 0.76, metalness: 0.08 }),
    cape: new THREE.MeshStandardMaterial({ color: 0x861527, roughness: 0.76, metalness: 0.05, side: THREE.DoubleSide }),
    tatter: new THREE.MeshStandardMaterial({ color: 0x3b1a22, roughness: 0.88, side: THREE.DoubleSide }),
    bone: new THREE.MeshStandardMaterial({ color: 0xdfd0b0, roughness: 0.6, metalness: 0.04 }),
    banner: new THREE.MeshStandardMaterial({ map: tex.bannerMap, roughness: 0.84, alphaTest: 0.25, side: THREE.DoubleSide }),
    carpet: new THREE.MeshStandardMaterial({ map: tex.carpetMap, roughness: 0.88, metalness: 0.04 }),
    windowGlass: new THREE.MeshBasicMaterial({ map: tex.windowMap, transparent: true, alphaTest: 0.1 }),
    roseGlass: new THREE.MeshBasicMaterial({ map: tex.roseMap, transparent: true, alphaTest: 0.1 }),
    wispMat: new THREE.MeshStandardMaterial({ map: tex.wispMap, color: 0x2ca8c2, emissive: 0x093446, emissiveIntensity: 0.85, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false }),
    glowMap: tex.glowMap, lavaRuneMap: tex.lavaRuneMap, slashMap: tex.slashMap, runeMap: tex.runeMap, beamMap: tex.beamMap,
    emberGlow: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    runeGlow: new THREE.MeshBasicMaterial({ color: 0x52fff0 }),
    runeFloor: new THREE.MeshBasicMaterial({ map: tex.runeMap, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  };
}

export function createFlutedPillar(mats, height = 7.4) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(lathe([[0.78, 0], [0.76, 0.42], [0.58, 0.56], [0.52, 0.72], [0.46, 0.88], [0.45, 0.96]], 12), mats.pillar);
  base.castShadow = true; base.receiveShadow = true;
  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.06, 8, 16), mats.gold);
  goldRing.rotation.x = Math.PI / 2; goldRing.position.y = 0.72;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, height - 1.72, 16), mats.fluted);
  shaft.position.y = 0.92 + (height - 1.72) * 0.5; shaft.castShadow = true; shaft.receiveShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.055, 8, 16), mats.gold);
  collar.rotation.x = Math.PI / 2; collar.position.y = height * 0.47;
  const cap = new THREE.Mesh(lathe([[0.42, 0], [0.58, 0.34], [0.68, 0.48], [0.72, 0.72]], 12), mats.fluted);
  cap.position.y = height - 0.78; cap.castShadow = true;
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 1.28), mats.gold);
  capGold.position.y = height - 0.42;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.3, 1.42), mats.pillar);
  abacus.position.y = height - 0.18; abacus.castShadow = true;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.56, 6), mats.darkIron);
  arm.rotation.z = Math.PI / 2; arm.position.set(0.56, 2.75, 0);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.07, 0.24, 8), mats.gold);
  cup.position.set(0.8, 2.86, 0);
  const flame = makeFlame(0xff9228, 0.56); flame.position.set(0.8, 2.94, 0);
  const halo = glowSp(mats.glowMap, 0xffaa48, 3.16, 1.65, 1.65, 0.65); halo.position.x = 0.8;
  g.add(base, goldRing, shaft, collar, cap, capGold, abacus, arm, cup, flame, halo);
  return { group: g, flame };
}

export function createSpanningArch(mats, x1, z1, x2, z2, springY = 5.6, lift = 2.7) {
  const g = new THREE.Group();
  const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
  for (const [ax, az] of [[x1, z1], [x2, z2]]) {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ax, springY, az),
      new THREE.Vector3(ax * 0.65 + mx * 0.35, springY + lift * 0.68, az * 0.65 + mz * 0.35),
      new THREE.Vector3(mx, springY + lift, mz),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.26, 8, false), mats.fluted);
    rib.castShadow = true; g.add(rib);
  }
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mats.gold);
  boss.position.set(mx, springY + lift - 0.04, mz); g.add(boss);
  return g;
}

export function createLancetWindow(mats) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.65, 4.9), mats.windowGlass));
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.44), mats.pillar);
  sill.position.y = -2.42;
  for (const s of [-1, 1]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.05, 0.36), mats.fluted);
    j.position.set(s * 1.32, -0.9, 0.06); g.add(j);
    const ac = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 1.32, 0.6, 0.1), new THREE.Vector3(s * 0.96, 1.72, 0.1), new THREE.Vector3(0, 2.5, 0.1)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ac, 10, 0.17, 6, false), mats.pillar));
  }
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 6), mats.gold);
  fin.position.set(0, 2.68, 0.12); g.add(sill, fin);
  return g;
}

// Recessed crypt wall arch with dark iron grate + skulls/buttress (replaces plain boxy walls!)
export function createWallAlcove(mats) {
  const g = new THREE.Group();
  const recess = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.4, 0.18), new THREE.MeshBasicMaterial({ color: 0x05080f }));
  recess.position.y = 2.0;
  for (const s of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.2, 0.52), mats.fluted);
    pier.position.set(s * 1.24, 3.1, 0.18); pier.castShadow = true; g.add(pier);
  }
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.3, 5), mats.darkIron);
    bar.position.set(i * 0.38, 2.0, 0.16); g.add(bar);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.12), mats.darkIron);
  cross.position.set(0, 2.4, 0.18);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.bone);
  skull.position.set(0, 0.52, 0.24);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.3, 0.48), mats.pillar);
  lintel.position.set(0, 3.82, 0.18);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 5), mats.darkIron);
  chain.position.set(-0.9, 5.2, 0.4);
  g.add(recess, cross, skull, lintel, chain);
  return g;
}

export function createSarcophagus(mats) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 2.4), mats.pillar);
  base.position.y = 0.36; base.castShadow = true; base.receiveShadow = true;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.2, 2.52), mats.darkIron);
  lid.position.y = 0.82;
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 1.9), mats.gold);
  crossV.position.y = 0.94;
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.16), mats.gold);
  crossH.position.set(0, 0.94, -0.35);
  g.add(base, lid, crossV, crossH); return g;
}

// Colossal shattered bronze sanctuary bell suspended overhead in Boss Sanctum!
export function createShatteredBell(mats) {
  const g = new THREE.Group();
  for (const [cx, cz] of [[-0.5, 0], [0.5, 0]]) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 7), mats.darkIron);
    ch.position.set(cx, 2.8, cz); g.add(ch);
  }
  const bellGeo = new THREE.LatheGeometry([
    [0.2, 1.2], [0.85, 1.0], [1.25, 0.2], [1.65, -0.7], [2.1, -1.3], [2.25, -1.48],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 18, 0, Math.PI * 1.72);
  const bell = new THREE.Mesh(bellGeo, mats.bronze);
  bell.castShadow = true;
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.09, 6, 18, Math.PI * 1.7), mats.gold);
  band.rotation.x = Math.PI / 2; band.position.y = -0.5;
  const coreGlow = glowSp(mats.glowMap, 0xff7028, -0.6, 3.6, 3.6, 0.58);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), mats.darkIron);
  clapper.position.set(0.2, -1.55, 0.1);
  g.add(bell, band, coreGlow, clapper);
  g.rotation.z = 0.22;
  return g;
}

// Tiered octagonal sanctuary dais with carved marble steps + rose window altar (Vault overhaul!)
export function createOctagonalDais(mats) {
  const g = new THREE.Group();
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.36, 8), mats.pillar);
  tier1.position.y = 0.18; tier1.receiveShadow = true;
  const trim1 = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.06, 6, 8), mats.gold);
  trim1.rotation.x = Math.PI / 2; trim1.position.y = 0.36;
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.45, 0.36, 8), mats.vaultFloor);
  tier2.position.y = 0.54; tier2.receiveShadow = true;
  const trim2 = new THREE.Mesh(new THREE.TorusGeometry(3.22, 0.07, 6, 8), mats.gold);
  trim2.rotation.x = Math.PI / 2; trim2.position.y = 0.72;
  g.add(tier1, trim1, tier2, trim2);
  return g;
}

export function createTreasureHoard(mats) {
  const g = new THREE.Group();
  for (const [cx, cz, cr, ch] of [
    [0, 0, 0.22, 0.28], [-0.28, 0.14, 0.18, 0.18], [0.3, -0.1, 0.19, 0.22],
    [-0.12, -0.26, 0.16, 0.14], [0.16, 0.28, 0.17, 0.12], [-0.46, -0.12, 0.14, 0.08],
    [0.48, 0.18, 0.13, 0.06], [0.06, 0.06, 0.18, 0.36], [-0.34, 0.32, 0.11, 0.05], [0.36, -0.34, 0.11, 0.05],
  ]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr * 1.08, ch, 10), mats.gold);
    st.position.set(cx, ch * 0.5, cz); g.add(st);
  }
  const goblet = new THREE.Mesh(lathe([[0.18, 0], [0.06, 0.12], [0.05, 0.32], [0.22, 0.52], [0.2, 0.68]], 10), mats.gold);
  goblet.position.set(-0.34, 0.18, 0.06); g.add(goblet);
  for (const [gx, gz, gh, col] of [[0.32, 0.16, 0.36, 0xff3b5e], [0.08, -0.28, 0.44, 0x4df5e2], [-0.08, 0.36, 0.32, 0x4e9cff]]) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.5, roughness: 0.08 }));
    gem.position.set(gx, gh * 0.85, gz); gem.scale.set(0.85, 1.45, 0.85); gem.rotation.z = (gx - gz) * 0.45; g.add(gem);
  }
  g.add(glowSp(mats.glowMap, 0xffd668, 0.5, 2.3, 1.8, 0.5));
  return g;
}

export function createBrazier(mats, colorHex = 0xff8c28) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(lathe([[0.54, 0], [0.32, 0.28], [0.16, 0.5], [0.13, 1.05], [0.3, 1.24], [0.54, 1.44], [0.58, 1.52]], 10), mats.darkIron);
  body.castShadow = true;
  const bowlGold = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.065, 6, 14), mats.gold);
  bowlGold.rotation.x = Math.PI / 2; bowlGold.position.y = 1.48;
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: colorHex }));
  coals.position.y = 1.36;
  const flame = makeFlame(colorHex, 1.15); flame.position.y = 1.44;
  const halo = glowSp(mats.glowMap, colorHex, 2.02, 3.3, 3.3, 0.68);
  const light = new THREE.PointLight(colorHex, 22, 16, 1.6);
  light.position.set(0, 2.45, 0);
  g.add(body, bowlGold, coals, flame, halo, light);
  return { group: g, flame, halo, light };
}

export function createChandelier(mats) {
  const g = new THREE.Group();
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.1, 6), mats.darkIron);
  ch.position.y = 1.55;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.09, 8, 22), mats.gold);
  ring.rotation.x = Math.PI / 2; g.add(ch, ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 1.6, z = Math.sin(a) * 1.6;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), mats.darkIron);
    sp.rotation.set(0, -a, Math.PI / 2); sp.position.set(x * 0.5, 0.06, z * 0.5);
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.28, 6), mats.bone);
    cd.position.set(x, 0.16, z);
    const hl = glowSp(mats.glowMap, 0xffc668, 0.44, 0.95, 0.95, 0.85); hl.position.set(x, 0.44, z);
    g.add(sp, cd, hl);
  }
  return g;
}

export function createBarrelProp(mats) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(lathe([[0.28, 0], [0.38, 0.3], [0.39, 0.62], [0.3, 0.94]], 10), mats.wood);
  body.castShadow = true; g.add(body);
  for (const hy of [0.22, 0.72]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.032, 5, 12), mats.darkIron);
    h.rotation.x = Math.PI / 2; h.position.y = hy; g.add(h);
  }
  return g;
}

// Sculpted LatheGeometry Hero Paladin (NO boxy LEGO limbs!)
export function createHeroMesh(mats) {
  const root = new THREE.Group();
  const legGeo = lathe([[0.12, 0], [0.1, 0.16], [0.14, 0.44], [0.16, 0.78]], 10);
  const leftLeg = new THREE.Mesh(legGeo, mats.darkIron); leftLeg.position.set(-0.18, 0.02, 0); leftLeg.castShadow = true;
  const rightLeg = leftLeg.clone(); rightLeg.position.x = 0.18;
  root.add(leftLeg, rightLeg);
  for (const s of [-1, 1]) {
    const knee = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 6), mats.gold);
    knee.position.set(s * 0.18, 0.48, 0.12); knee.rotation.x = Math.PI * 0.42;
    root.add(knee);
  }
  // Tapered Gothic cuirass + wasp waist + flared armored fauld
  const torso = new THREE.Mesh(lathe([[0.38, 0.62], [0.27, 0.92], [0.36, 1.24], [0.42, 1.5], [0.22, 1.62]], 12), mats.steel);
  torso.castShadow = true;
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.06, 6, 14), mats.gold);
  belt.rotation.x = Math.PI / 2; belt.position.y = 0.9;
  const tabard = makeCurvedCape(mats.cape, 0.34, 0.44, 0.64);
  tabard.position.set(0, 0.9, 0.28); tabard.rotation.y = Math.PI;
  root.add(torso, belt, tabard);

  for (const s of [-1, 1]) {
    const pA = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.steel);
    pA.position.set(s * 0.45, 1.5, 0); pA.scale.set(1.12, 0.78, 1.0); pA.castShadow = true;
    const pB = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.darkIron);
    pB.position.set(s * 0.56, 1.35, 0); pB.scale.set(0.9, 0.64, 0.88);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 14), mats.gold);
    rim.position.set(s * 0.45, 1.44, 0); rim.rotation.x = Math.PI / 2;
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 5), mats.gold);
    fin.position.set(s * 0.34, 1.72, 0);
    root.add(pA, pB, rim, fin);
  }
  // Visored barbute/sallet helm + glowing amber eye slit + sweeping crimson crest
  const helm = new THREE.Mesh(lathe([[0.22, 1.62], [0.25, 1.84], [0.24, 2.04], [0.14, 2.22], [0.02, 2.28]], 12), mats.steel);
  helm.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd068 }));
  visor.position.set(0, 1.88, 0.22);
  const crest = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.2, 0.1), new THREE.Vector3(0, 2.52, -0.18), new THREE.Vector3(0, 2.18, -0.66),
  ]), 10, 0.11, 7, false), mats.cape);
  const cape = makeCurvedCape(mats.cape, 0.76, 1.32, 1.56);
  cape.position.set(0, 1.58, -0.26);
  root.add(helm, visor, crest, cape);

  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.emberGlow);
  lantern.position.set(-0.48, 0.9, 0.28);
  const heroLight = new THREE.PointLight(0xffb456, 20, 14, 1.55);
  heroLight.position.set(-0.35, 1.9, 0.45);
  root.add(lantern, heroLight);

  const shieldPivot = new THREE.Group(); shieldPivot.position.set(-0.56, 1.2, 0.24);
  shieldPivot.add(new THREE.Mesh(new THREE.ExtrudeGeometry(kiteShape(0.32, 0.48), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), mats.steel));
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.05), mats.gold); cv.position.set(0, 0, 0.1);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.05), mats.gold); ch.position.set(0, 0.14, 0.1);
  shieldPivot.add(cv, ch); shieldPivot.rotation.y = -0.35; root.add(shieldPivot);

  const weaponPivot = new THREE.Group(); weaponPivot.position.set(0.56, 1.24, 0.16);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), mats.darkIron);
  grip.rotation.x = Math.PI / 2; grip.position.z = 0.18;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.11), mats.gold); guard.position.z = 0.36;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 1.96), new THREE.MeshStandardMaterial({ color: 0xe6f5ff, emissive: 0x35b4cc, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.94 }));
  blade.position.z = 1.32; blade.castShadow = true;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 1.56), mats.runeGlow); edge.position.z = 1.22;
  weaponPivot.add(grip, guard, blade, edge); root.add(weaponPivot);

  const aura = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.78, 30), new THREE.MeshBasicMaterial({ color: 0xf4c55c, transparent: true, opacity: 0.52, side: THREE.DoubleSide }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = 0.05; root.add(aura);
  return { root, weaponPivot, shieldPivot, cape, leftLeg, rightLeg, lantern, aura };
}

export function createEnemyMesh(type, mats) {
  const root = new THREE.Group();

  if (type === 'skeleton') {
    // Hooded dark-iron Skeleton Knight: weathered bone ribcage, glowing emerald slit eyes, jagged curved falchion
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(lathe([[0.09, 0], [0.06, 0.3], [0.09, 0.68]], 7), mats.bone);
      leg.position.set(s * 0.17, 0.02, 0); leg.castShadow = true; root.add(leg);
      const gr = new THREE.Mesh(lathe([[0.11, 0.06], [0.09, 0.38]], 7), mats.darkIron);
      gr.position.set(s * 0.17, 0, 0); root.add(gr);
    }
    const cloak = makeCurvedCape(mats.tatter, 0.6, 0.88, 1.3);
    cloak.position.set(0, 1.52, -0.2); root.add(cloak);
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.82, 6), mats.bone);
    spine.position.y = 1.1; root.add(spine);
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.22 + r * 0.025, 0.04, 6, 12), mats.bone);
      rib.rotation.x = Math.PI / 2; rib.scale.set(1.22, 0.78, 1); rib.position.y = 0.98 + r * 0.16; root.add(rib);
    }
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.darkIron);
      p.scale.set(1.16, 0.72, 0.9); p.position.set(s * 0.42, 1.44, 0);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), mats.gold);
      sp.position.set(s * 0.56, 1.58, 0); sp.rotation.z = -s * 0.68;
      root.add(p, sp);
    }
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.bone);
    skull.scale.set(0.95, 1.12, 1.0); skull.position.y = 1.78; skull.castShadow = true;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.2), mats.bone); jaw.position.set(0, 1.58, 0.08);
    const hood = new THREE.Mesh(lathe([[0.32, 1.62], [0.3, 1.98], [0.18, 2.22], [0.02, 2.34]], 10), mats.darkIron);
    hood.position.set(0, 0, -0.06); hood.rotation.x = -0.18;
    root.add(skull, jaw, hood);
    for (const s of [-1, 1]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0x05080c }));
      sock.position.set(s * 0.085, 1.78, 0.2);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.028, 0.06), mats.runeGlow);
      eye.position.set(s * 0.085, 1.78, 0.23); eye.rotation.z = -s * 0.22;
      root.add(sock, eye);
    }
    const blade = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, 1.16, 0.16), new THREE.Vector3(0.54, 1.24, 0.9), new THREE.Vector3(0.32, 1.44, 1.62),
    ]), 8, 0.06, 4, false), mats.steel);
    const sh = new THREE.Mesh(new THREE.ExtrudeGeometry(kiteShape(0.27, 0.44), { depth: 0.07, bevelEnabled: false }), mats.darkIron);
    sh.position.set(-0.48, 1.16, 0.2); sh.rotation.y = Math.PI * 0.42;
    root.add(blade, sh);
  } else if (type === 'wraith') {
    // Haunting flared Shadow Wraith: billowing tapered ghostly cloak + deep dark cowl + diagonal reaper scythe!
    const core = new THREE.Mesh(lathe([[0.64, 0.14], [0.48, 0.72], [0.34, 1.48], [0.42, 1.88], [0.2, 2.08]], 12), mats.wispMat);
    core.castShadow = true; root.add(core);
    const inner = new THREE.Mesh(lathe([[0.36, 0.45], [0.24, 1.25], [0.28, 1.85]], 8), new THREE.MeshBasicMaterial({ color: 0x040912, transparent: true, opacity: 0.88 }));
    root.add(inner);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.45), mats.wispMat);
      tail.position.set(Math.cos(a) * 0.42, 0.88, Math.sin(a) * 0.42);
      tail.rotation.set(0.32, -a + Math.PI * 0.5, 0); root.add(tail);
    }
    const hood = new THREE.Mesh(lathe([[0.46, 1.72], [0.38, 2.1], [0.24, 2.38], [0.06, 2.5]], 10), mats.darkIron);
    hood.position.set(0, 0, -0.05); hood.rotation.x = -0.28;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0x010408 }));
    face.position.set(0, 2.04, 0.12); root.add(hood, face);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.05), mats.runeGlow);
      eye.position.set(s * 0.085, 2.04, 0.32); eye.rotation.z = -s * 0.32;
      root.add(eye);
    }
    // Sleek diagonal reaper scythe mounted cleanly on dark iron shaft!
    const scythe = new THREE.Group();
    scythe.position.set(0.56, 1.38, 0.24); scythe.rotation.set(0.22, -0.25, 0.26);
    scythe.add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.7, 6), mats.darkIron));
    const sb = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.38, 4), mats.runeGlow);
    sb.position.set(-0.56, 1.24, 0.08); sb.rotation.z = 1.22; sb.scale.set(0.35, 1, 1);
    scythe.add(sb);
    root.add(scythe, glowSp(mats.glowMap, 0x38e8d8, 1.65, 2.5, 2.7, 0.36));
  } else if (type === 'acolyte') {
    const robe = new THREE.Mesh(lathe([[0.62, 0], [0.46, 0.7], [0.28, 1.52], [0.36, 1.65]], 10), mats.cape);
    robe.castShadow = true;
    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.32, 0.54), mats.gold); stole.position.set(0, 0.96, 0.04);
    const hood = new THREE.Mesh(lathe([[0.32, 1.62], [0.26, 2.02], [0.06, 2.34]], 8), mats.cape);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.16), mats.gold); mask.position.set(0, 1.76, 0.18);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.45, 6), mats.gold);
    staff.position.set(0.48, 1.22, 0.22); staff.rotation.x = 0.16;
    const fl = makeFlame(0xff6b20, 0.72); fl.position.set(0.48, 2.42, 0.42);
    root.add(robe, stole, hood, mask, staff, fl, glowSp(mats.glowMap, 0xff7b28, 2.5, 1.7, 1.7, 0.58));
  } else if (type === 'warden') {
    // Towering Gothic Colossus in weathered bronze & iron plate, royal mantle, molten furnace grille, horned miter-crown!
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(lathe([[0.3, 0], [0.22, 0.35], [0.32, 0.85], [0.36, 1.36]], 10), mats.darkIron);
      leg.position.set(s * 0.48, 0, 0); leg.castShadow = true;
      root.add(leg);
    }
    // Fluted gothic armored fauld skirt (replaces boxy square hips!)
    const fauld = new THREE.Mesh(lathe([[1.02, 0.9], [0.84, 1.24], [0.68, 1.54]], 10), mats.darkIron);
    fauld.castShadow = true;
    const fTrim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 6, 12), mats.gold);
    fTrim.rotation.x = Math.PI / 2; fTrim.position.y = 0.92;
    root.add(fauld, fTrim);
    const cuirass = new THREE.Mesh(lathe([[0.64, 1.22], [0.58, 1.56], [0.96, 2.25], [1.14, 2.95], [0.58, 3.12]], 12), mats.bronze);
    cuirass.castShadow = true;
    const mantle = makeCurvedCape(mats.cape, 1.8, 2.6, 3.0); mantle.position.set(0, 2.95, -0.78);
    root.add(cuirass, mantle);
    // Glowing molten furnace grille chest!
    const fCore = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.92, 0.24), new THREE.MeshBasicMaterial({ color: 0xff8c28 }));
    fCore.position.set(0, 2.34, 0.88);
    const fHot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.26), new THREE.MeshBasicMaterial({ color: 0xffea96 }));
    fHot.position.set(0, 2.34, 0.9);
    root.add(fCore, fHot, glowSp(mats.glowMap, 0xff7a24, 2.34, 2.6, 2.4, 0.72));
    for (let b = -1; b <= 1; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.98, 0.12), mats.darkIron);
      bar.position.set(b * 0.22, 2.34, 1.01); root.add(bar);
    }
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), mats.darkIron);
      p.scale.set(1.18, 0.8, 1.0); p.position.set(s * 1.22, 2.94, 0); p.castShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 6, 14), mats.gold);
      rim.position.set(s * 1.22, 2.8, 0); rim.rotation.x = Math.PI / 2;
      const bell = makeBell(mats, 0.92); bell.position.set(s * 1.44, 2.28, 0.16);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.82, 6), mats.gold);
      sp.position.set(s * 1.58, 3.36, 0); sp.rotation.z = -s * 0.72;
      root.add(p, rim, bell, sp);
    }
    // Horned Cathedral Miter-Crown Helm
    const head = new THREE.Mesh(lathe([[0.42, 3.1], [0.46, 3.48], [0.4, 3.86], [0.22, 4.18], [0.02, 4.35]], 10), mats.darkIron);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.16), new THREE.MeshBasicMaterial({ color: 0xffb844 }));
    visor.position.set(0, 3.54, 0.39);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.09, 6, 14), mats.gold);
    crown.position.y = 3.84; crown.rotation.x = Math.PI / 2;
    root.add(head, visor, crown);
    for (const s of [-1, 1]) {
      root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.44, 3.86, 0), new THREE.Vector3(s * 0.86, 4.36, -0.04), new THREE.Vector3(s * 0.66, 4.94, 0.14),
      ]), 8, 0.11, 7, false), mats.gold));
    }
    const halb = new THREE.Group(); halb.position.set(1.62, 2.3, 0.48); halb.rotation.set(0.4, 0, -0.22);
    halb.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 5.0, 8), mats.gold));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.15, 4), mats.steel); tip.position.y = 2.9;
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.18, 6, 14, Math.PI * 1.14), mats.steel);
    cres.position.set(0, 1.92, 0.26); cres.rotation.set(0, Math.PI * 0.5, -Math.PI * 0.56);
    const glowE = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 6, 14, Math.PI * 1.14), new THREE.MeshBasicMaterial({ color: 0xff8c2a }));
    glowE.position.set(0, 1.92, 0.26); glowE.rotation.set(0, Math.PI * 0.5, -Math.PI * 0.56);
    const wb = makeBell(mats, 1.25); wb.position.set(0, 1.56, -0.36);
    halb.add(tip, cres, glowE, wb); root.add(halb);
    const bossL = new THREE.PointLight(0xff6b24, 34, 18, 1.4); bossL.position.set(0, 2.8, 1.5); root.add(bossL);
  }

  const rRad = type === 'warden' ? 4.8 : 1.55;
  const teleRing = new THREE.Mesh(
    new THREE.PlaneGeometry(rRad * 2, rRad * 2),
    new THREE.MeshBasicMaterial({
      map: type === 'warden' ? mats.lavaRuneMap : mats.runeMap,
      color: type === 'wraith' ? 0x52f7e4 : 0xff6228,
      transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  teleRing.rotation.x = -Math.PI / 2; teleRing.position.y = 0.08; root.add(teleRing);
  return { root, teleRing };
}

export function createChestMesh(mats, opened = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.62, 0.84), mats.wood);
  body.position.y = 0.31; body.castShadow = true; g.add(body);
  for (const sx of [-0.38, 0.38]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.88), mats.gold);
    st.position.set(sx, 0.32, 0); g.add(st);
  }
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.62, -0.42);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 0.88), mats.wood); lid.position.set(0, 0.15, 0.42); lid.castShadow = true;
  const tr = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.9), mats.gold); tr.position.set(0, 0.05, 0.42);
  lidPivot.add(lid, tr); lidPivot.rotation.x = opened ? -1.42 : 0;
  const glow = glowSp(mats.glowMap, 0xffd258, 1.15, 3.0, 3.2, opened ? 0.82 : 0);
  const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 6), mats.gold);
  coinPile.scale.set(1.35, 0.5, 0.9); coinPile.position.y = 0.64; coinPile.visible = opened;
  g.add(lidPivot, glow, coinPile); return { group: g, lidPivot, glow, coinPile };
}

export function createShrineMesh(mats, colorHex = 0x4df5df) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), mats.runeFloor);
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.04;
  const plinth = new THREE.Mesh(lathe([[1.12, 0], [0.84, 0.24], [0.78, 0.72], [0.96, 0.86]], 8), mats.pillar);
  const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.065, 6, 16), mats.gold);
  goldTrim.rotation.x = Math.PI / 2; goldTrim.position.y = 0.84;
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 1.65, roughness: 0.08 }));
  crystal.position.y = 2.02; crystal.scale.set(0.72, 1.5, 0.72);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 6, 24), new THREE.MeshBasicMaterial({ color: colorHex }));
  ring.position.y = 2.02;
  const light = new THREE.PointLight(colorHex, 28, 17, 1.45); light.position.y = 2.6;
  g.add(disc, plinth, goldTrim, crystal, ring, glowSp(mats.glowMap, colorHex, 2.0, 3.8, 4.0, 0.62), light);
  return { group: g, disc, crystal, ring, light };
}

export function createLootMesh(kind, mats) {
  const g = new THREE.Group();
  if (kind === 'gold') {
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), mats.gold);
      c.position.set((i - 1.5) * 0.14, 0.16 + (i % 2) * 0.12, i % 2 === 0 ? 0.1 : -0.1);
      c.rotation.x = i === 1 ? Math.PI * 0.45 : 0.18; g.add(c);
    }
    const h = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.44, 18), new THREE.MeshBasicMaterial({ color: 0xffd666, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    h.rotation.x = -Math.PI / 2; h.position.y = 0.04; g.add(h);
  } else if (kind === 'potion') {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe63656, emissive: 0xa01830, emissiveIntensity: 1.05, roughness: 0.14 }));
    fl.position.y = 0.34;
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 8), mats.gold); nk.position.y = 0.58;
    g.add(fl, nk, glowSp(mats.glowMap, 0xff5572, 0.4, 1.3, 1.3, 0.55));
  } else if (kind === 'key') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14), mats.gold); bow.position.set(-0.14, 0.44, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.44, 6), mats.gold);
    stem.rotation.z = Math.PI / 2; stem.position.set(0.18, 0.44, 0); g.add(bow, stem);
  } else {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0x5af7e4, emissive: 0x16c2b0, emissiveIntensity: 1.5, roughness: 0.08 }));
    gem.position.y = 0.56; gem.scale.set(0.85, 1.38, 0.85);
    g.add(gem, glowSp(mats.glowMap, 0x5ef8e8, 0.68, 1.9, 2.3, 0.72));
  }
  return g;
}

export function createStairsMesh(mats) {
  const g = new THREE.Group();
  const fr = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.8), mats.gold); fr.position.y = 0.12;
  const well = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 2.3), new THREE.MeshBasicMaterial({ color: 0x06101a })); well.position.y = 0.13;
  g.add(fr, well);
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.46), mats.pillar);
    st.position.set(0, 0.14 - i * 0.1, 0.82 - i * 0.52); g.add(st);
  }
  g.add(glowSp(mats.glowMap, 0x52f7e4, 1.4, 3.4, 3.6, 0.6));
  return g;
}
