// Sculpted Gothic Three.js builders: fluted pillars, lancet tracery, hero, skeletons, wraiths, boss, treasure.
import * as THREE from '../vendor/three.module.min.js';

export function buildMaterials(tex) {
  return {
    floor: new THREE.MeshStandardMaterial({
      map: tex.floorMap,
      bumpMap: tex.floorBump,
      bumpScale: 0.09,
      roughnessMap: tex.floorRough,
      roughness: 0.5,
      metalness: 0.2,
    }),
    vaultFloor: new THREE.MeshStandardMaterial({
      map: tex.vaultFloor,
      bumpMap: tex.floorBump,
      bumpScale: 0.05,
      roughness: 0.28,
      metalness: 0.46,
    }),
    wall: new THREE.MeshStandardMaterial({
      map: tex.wallMap,
      bumpMap: tex.wallBump,
      bumpScale: 0.13,
      roughness: 0.78,
      metalness: 0.08,
    }),
    pillar: new THREE.MeshStandardMaterial({
      color: 0x7b879c,
      bumpMap: tex.wallBump,
      bumpScale: 0.08,
      roughness: 0.6,
      metalness: 0.14,
    }),
    fluted: new THREE.MeshStandardMaterial({
      map: tex.pillarMap,
      bumpMap: tex.pillarBump,
      bumpScale: 0.14,
      roughnessMap: tex.pillarRough,
      roughness: 0.56,
      metalness: 0.12,
    }),
    darkIron: new THREE.MeshStandardMaterial({ color: 0x303744, roughness: 0.36, metalness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc2d2e8, roughness: 0.2, metalness: 0.9 }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xf4c45a,
      roughness: 0.2,
      metalness: 0.88,
      emissive: 0x6b4508,
      emissiveIntensity: 0.55,
    }),
    wood: new THREE.MeshStandardMaterial({ map: tex.woodMap, roughness: 0.74, metalness: 0.08 }),
    cape: new THREE.MeshStandardMaterial({ color: 0x991b2e, roughness: 0.74, metalness: 0.05, side: THREE.DoubleSide }),
    tatter: new THREE.MeshStandardMaterial({ color: 0x481a24, roughness: 0.85, metalness: 0.04, side: THREE.DoubleSide }),
    bone: new THREE.MeshStandardMaterial({ color: 0xe6dac0, roughness: 0.58, metalness: 0.04 }),
    banner: new THREE.MeshStandardMaterial({
      map: tex.bannerMap,
      roughness: 0.82,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
    }),
    carpet: new THREE.MeshStandardMaterial({ map: tex.carpetMap, roughness: 0.86, metalness: 0.04 }),
    windowGlass: new THREE.MeshBasicMaterial({ map: tex.windowMap, transparent: true, alphaTest: 0.1 }),
    glowMap: tex.glowMap,
    dangerMap: tex.dangerMap,
    slashMap: tex.slashMap,
    emberGlow: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    runeGlow: new THREE.MeshBasicMaterial({ color: 0x4df5df }),
    runeFloor: new THREE.MeshBasicMaterial({
      map: tex.runeMap,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}

function makeFlameCluster(colorHex = 0xff9428, scale = 1.0) {
  const g = new THREE.Group();
  const outer = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false });
  const mid = new THREE.MeshBasicMaterial({ color: 0xffd160, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  const core = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  for (const [x, y, z, r, h, rx, rz, mat] of [
    [0, 0.38, 0, 0.24, 0.88, 0, 0, outer],
    [-0.12, 0.28, 0.06, 0.16, 0.64, 0.2, 0.14, mid],
    [0.12, 0.3, -0.05, 0.15, 0.6, -0.18, -0.12, mid],
    [0, 0.24, 0, 0.11, 0.44, 0, 0, core],
  ]) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    t.position.set(x, y, z);
    t.rotation.set(rx, 0, rz);
    g.add(t);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeGlowSprite(mats, color, y, sx, sy = sx, op = 0.58) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: mats.glowMap, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  sp.position.y = y;
  sp.scale.set(sx, sy, 1);
  return sp;
}

function makeKiteShieldShape(w = 0.34, h = 0.5) {
  const s = new THREE.Shape();
  s.moveTo(-w, h);
  s.lineTo(w, h);
  s.lineTo(w * 0.92, -h * 0.08);
  s.quadraticCurveTo(w * 0.52, -h * 0.72, 0, -h);
  s.quadraticCurveTo(-w * 0.52, -h * 0.72, -w * 0.92, -h * 0.08);
  s.closePath();
  return s;
}

function makeWarBell(mats, scale = 1.0) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.52, 6), mats.darkIron);
  chain.position.y = 0.24;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 0.34, 10), mats.gold);
  bell.position.y = -0.14;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 6, 12), mats.gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.3;
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), mats.darkIron);
  clapper.position.y = -0.34;
  g.add(chain, bell, rim, clapper);
  g.scale.setScalar(scale);
  return g;
}

export function createFlutedPillar(mats, height = 7.4) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.42, 8), mats.pillar);
  plinth.position.y = 0.21;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  const subPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 1.24), mats.pillar);
  subPlinth.position.y = 0.52;
  const torusLow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 16), mats.gold);
  torusLow.rotation.x = Math.PI / 2;
  torusLow.position.y = 0.72;
  const torusHi = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 16), mats.pillar);
  torusHi.rotation.x = Math.PI / 2;
  torusHi.position.y = 0.88;
  g.add(plinth, subPlinth, torusLow, torusHi);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, height - 1.68, 16), mats.fluted);
  shaft.position.y = 0.9 + (height - 1.68) * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.055, 8, 16), mats.gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = height * 0.47;
  g.add(collar);

  // Flared stepped Gothic capital
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 0.36, 12), mats.fluted);
  neck.position.y = height - 0.66;
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 1.26), mats.gold);
  capGold.position.y = height - 0.44;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.32, 1.36), mats.pillar);
  abacus.position.y = height - 0.2;
  abacus.castShadow = true;
  g.add(neck, capGold, abacus);

  // Wrought iron wall sconce + flame cluster
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.58, 6), mats.darkIron);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.56, 2.75, 0);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.07, 0.24, 8), mats.gold);
  cup.position.set(0.8, 2.86, 0);
  const flame = makeFlameCluster(0xff9428, 0.54);
  flame.position.set(0.8, 2.94, 0);
  const halo = makeGlowSprite(mats, 0xffb454, 3.16, 1.6, 1.6, 0.6);
  halo.position.x = 0.8;
  g.add(arm, cup, flame, halo);
  return { group: g, flame };
}

// Pointed Gothic ogival rib arch connecting pillar pairs cleanly!
export function createSpanningArch(mats, x1, z1, x2, z2, springY = 5.6, crownLift = 2.7) {
  const g = new THREE.Group();
  const mx = (x1 + x2) * 0.5;
  const mz = (z1 + z2) * 0.5;
  const left = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x1, springY, z1),
    new THREE.Vector3(x1 * 0.65 + mx * 0.35, springY + crownLift * 0.68, z1 * 0.65 + mz * 0.35),
    new THREE.Vector3(mx, springY + crownLift, mz),
  ]);
  const right = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x2, springY, z2),
    new THREE.Vector3(x2 * 0.65 + mx * 0.35, springY + crownLift * 0.68, z2 * 0.65 + mz * 0.35),
    new THREE.Vector3(mx, springY + crownLift, mz),
  ]);
  for (const c of [left, right]) {
    const rib = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.24, 8, false), mats.fluted);
    rib.castShadow = true;
    g.add(rib);
  }
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mats.gold);
  boss.position.set(mx, springY + crownLift - 0.05, mz);
  g.add(boss);
  return g;
}

// Pointed Gothic stained-glass lancet arch framed in 3D stone jambs & hood molding!
export function createLancetWindow(mats) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 4.9), mats.windowGlass);
  g.add(glass);

  // 3D stone side jambs + sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.3, 0.42), mats.pillar);
  sill.position.y = -2.42;
  for (const s of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.05, 0.34), mats.fluted);
    jamb.position.set(s * 1.32, -0.9, 0.05);
    g.add(jamb);
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 1.32, 0.6, 0.08),
      new THREE.Vector3(s * 0.96, 1.72, 0.08),
      new THREE.Vector3(0, 2.48, 0.08),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 10, 0.16, 6, false), mats.pillar));
  }
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 6), mats.gold);
  finial.position.set(0, 2.66, 0.12);
  g.add(sill, finial);
  return g;
}

export function createWallReliquary(mats) {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.25, 0.22), mats.darkIron);
  const archTop = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.56, 4), mats.gold);
  archTop.position.y = 0.85;
  archTop.rotation.y = Math.PI * 0.25;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mats.bone);
  skull.position.set(0, 0.06, 0.18);
  const glow = makeGlowSprite(mats, 0xffaa44, -0.1, 1.1, 1.1, 0.45);
  glow.position.z = 0.26;
  g.add(back, archTop, skull, glow);
  return g;
}

export function createTreasureHoard(mats) {
  const g = new THREE.Group();
  // Organic clustered piles of stacked & spilled gold coins (no smooth pancake mound!)
  const coinOffsets = [
    [0, 0, 0.22, 0.28], [-0.28, 0.14, 0.18, 0.18], [0.3, -0.1, 0.19, 0.22],
    [-0.12, -0.26, 0.16, 0.14], [0.16, 0.28, 0.17, 0.12], [-0.46, -0.12, 0.14, 0.08],
    [0.48, 0.18, 0.13, 0.06], [0.06, 0.06, 0.18, 0.34], [-0.34, 0.32, 0.11, 0.05],
    [0.36, -0.34, 0.11, 0.05], [0.56, -0.18, 0.1, 0.04], [-0.52, 0.26, 0.1, 0.04],
  ];
  for (const [cx, cz, cr, ch] of coinOffsets) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr * 1.08, ch, 10), mats.gold);
    stack.position.set(cx, ch * 0.5, cz);
    g.add(stack);
  }
  // Turned brass chalice + crown ring
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.08, 10), mats.gold);
  cBase.position.set(-0.34, 0.24, 0.06);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 8), mats.gold);
  cStem.position.set(-0.34, 0.44, 0.06);
  const cCup = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.09, 0.26, 10), mats.gold);
  cCup.position.set(-0.34, 0.68, 0.06);
  g.add(cBase, cStem, cCup);

  // Larger faceted ruby, sapphire & emerald crystal clusters
  for (const [gx, gz, gh, col] of [
    [0.32, 0.16, 0.36, 0xff3b5e],
    [0.08, -0.28, 0.44, 0x4df5e2],
    [-0.08, 0.36, 0.32, 0x4e9cff],
  ]) {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, roughness: 0.08 })
    );
    gem.position.set(gx, gh * 0.85, gz);
    gem.scale.set(0.85, 1.45, 0.85);
    gem.rotation.z = (gx - gz) * 0.45;
    g.add(gem);
  }
  g.add(makeGlowSprite(mats, 0xffd668, 0.48, 2.3, 1.8, 0.45));
  return g;
}

export function createBrazier(mats, colorHex = 0xff942c) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 0.36, 8), mats.pillar);
  base.position.y = 0.18;
  base.castShadow = true;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.94, 8), mats.darkIron);
  stem.position.y = 0.78;
  stem.castShadow = true;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.26, 0.36, 10), mats.gold);
  bowl.position.y = 1.32;
  bowl.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 6, 14), mats.darkIron);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.48;
  const coals = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  coals.position.y = 1.36;
  const flame = makeFlameCluster(colorHex, 1.12);
  flame.position.y = 1.44;
  const halo = makeGlowSprite(mats, colorHex, 2.02, 3.1, 3.1, 0.64);
  const light = new THREE.PointLight(colorHex, 16, 16, 1.45);
  light.position.set(0, 2.4, 0);
  g.add(base, stem, bowl, rim, coals, flame, halo, light);
  return { group: g, flame, halo, light };
}

export function createChandelier(mats) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6), mats.darkIron);
  chain.position.y = 1.55;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.085, 8, 22), mats.gold);
  ring.rotation.x = Math.PI / 2;
  g.add(chain, ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 1.6;
    const z = Math.sin(a) * 1.6;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), mats.darkIron);
    spoke.rotation.z = Math.PI / 2;
    spoke.rotation.y = -a;
    spoke.position.set(x * 0.5, 0.06, z * 0.5);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.28, 6), mats.bone);
    candle.position.set(x, 0.16, z);
    const halo = makeGlowSprite(mats, 0xffc668, 0.44, 0.95, 0.95, 0.8);
    halo.position.set(x, 0.44, z);
    g.add(spoke, candle, halo);
  }
  return g;
}

export function createBarrelProp(mats) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.94, 10), mats.wood);
  body.position.y = 0.47;
  body.castShadow = true;
  g.add(body);
  for (const hy of [0.22, 0.72]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 5, 12), mats.darkIron);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  return g;
}

export function createHeroMesh(mats) {
  const root = new THREE.Group();
  // Sculpted steel greaves + knee cops + sabatons
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.78, 8), mats.darkIron);
    leg.position.set(s * 0.18, 0.39, 0);
    leg.castShadow = true;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.gold);
    knee.position.set(s * 0.18, 0.48, 0.1);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.36), mats.steel);
    boot.position.set(s * 0.18, 0.07, 0.06);
    root.add(leg, knee, boot);
  }
  // Cuirass, faulds & embroidered crimson tabard
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.28, 0.88, 10), mats.steel);
  torso.position.y = 1.15;
  torso.castShadow = true;
  const fauld = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.41, 0.32, 10), mats.darkIron);
  fauld.position.y = 0.72;
  const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.8, 0.54), mats.cape);
  tabard.position.set(0, 0.84, 0.02);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 10), mats.gold);
  belt.position.y = 0.84;
  root.add(torso, fauld, tabard, belt);

  // Layered beveled gothic pauldrons + raised brass ridges
  for (const s of [-1, 1]) {
    const paulA = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.steel);
    paulA.position.set(s * 0.44, 1.5, 0);
    paulA.scale.set(1.1, 0.78, 1.0);
    paulA.castShadow = true;
    const paulB = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 6), mats.darkIron);
    paulB.position.set(s * 0.56, 1.36, 0);
    paulB.scale.set(0.92, 0.65, 0.88);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 14), mats.gold);
    rim.position.set(s * 0.44, 1.44, 0);
    rim.rotation.x = Math.PI / 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.28), mats.gold);
    fin.position.set(s * 0.34, 1.66, 0);
    root.add(paulA, paulB, rim, fin);
  }

  // Fluted helm, warm amber/gold glowing visor slit & sweeping feathered plume crest
  const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.44, 10), mats.steel);
  helm.position.y = 1.85;
  helm.castShadow = true;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), mats.steel);
  dome.position.y = 2.02;
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.14), mats.gold);
  brow.position.set(0, 1.94, 0.18);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.08), new THREE.MeshBasicMaterial({ color: 0xffc65c }));
  visor.position.set(0, 1.86, 0.22);
  const crestCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.2, 0.08),
    new THREE.Vector3(0, 2.48, -0.18),
    new THREE.Vector3(0, 2.22, -0.58),
  ]);
  const plume = new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 10, 0.1, 7, false), mats.cape);
  root.add(helm, dome, brow, visor, plume);

  // Segmented 3-panel flowing crimson cloak
  const cape = new THREE.Group();
  cape.position.set(0, 1.56, -0.3);
  for (const [cx, cw, ch, rx] of [[0, 0.56, 1.48, 0.28], [-0.32, 0.38, 1.32, 0.36], [0.32, 0.38, 1.32, 0.36]]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch, 2, 4), mats.cape);
    panel.position.set(cx, -ch * 0.45, -0.1);
    panel.rotation.x = rx;
    panel.castShadow = true;
    cape.add(panel);
  }
  root.add(cape);

  // Hip lantern + warm anchor light
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.emberGlow);
  lantern.position.set(-0.46, 0.88, 0.28);
  const heroLight = new THREE.PointLight(0xffb456, 17, 15, 1.4);
  heroLight.position.set(-0.35, 1.9, 0.45);
  root.add(lantern, heroLight);

  // Ornate pointed Kite Shield with brass cross relief
  const shieldPivot = new THREE.Group();
  shieldPivot.position.set(-0.58, 1.2, 0.22);
  const shGeo = new THREE.ExtrudeGeometry(makeKiteShieldShape(0.32, 0.48), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  const shieldPlate = new THREE.Mesh(shGeo, mats.steel);
  shieldPlate.castShadow = true;
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.05), mats.gold);
  crossV.position.set(0, 0, 0.09);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.05), mats.gold);
  crossH.position.set(0, 0.14, 0.09);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.gold);
  boss.position.set(0, 0.14, 0.12);
  shieldPivot.add(shieldPlate, crossV, crossH, boss);
  shieldPivot.rotation.y = -0.35;
  root.add(shieldPivot);

  // Rune-etched tapered broadsword
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.56, 1.24, 0.16);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), mats.darkIron);
  hilt.rotation.x = Math.PI / 2;
  hilt.position.z = 0.18;
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mats.gold);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.11), mats.gold);
  cross.position.z = 0.36;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.045, 1.88),
    new THREE.MeshStandardMaterial({ color: 0xe2f3ff, emissive: 0x35aac0, emissiveIntensity: 0.7, roughness: 0.12, metalness: 0.94 })
  );
  blade.position.z = 1.28;
  blade.castShadow = true;
  const runeVein = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 1.48), mats.runeGlow);
  runeVein.position.z = 1.18;
  weaponPivot.add(pommel, hilt, cross, blade, runeVein);
  root.add(weaponPivot);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.64, 0.78, 30),
    new THREE.MeshBasicMaterial({ color: 0xf4c55c, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  root.add(aura);

  return { root, weaponPivot, shieldPivot, cape, leftLeg: root.children[0], rightLeg: root.children[3], lantern, aura };
}

export function createEnemyMesh(type, mats) {
  const root = new THREE.Group();

  if (type === 'skeleton') {
    // Articulated Undead Knight: bone legs/ribcage/skull, tattered split tabard, curved falchion, iron kite shield
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.7, 6), mats.bone);
      leg.position.set(s * 0.17, 0.35, 0);
      leg.castShadow = true;
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.32, 6), mats.darkIron);
      greave.position.set(s * 0.17, 0.24, 0);
      const tab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.62), mats.tatter);
      tab.position.set(s * 0.12, 0.64, 0.18);
      tab.rotation.x = -0.14;
      root.add(leg, greave, tab);
    }
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.26), mats.bone);
    pelvis.position.y = 0.76;
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.76, 6), mats.bone);
    spine.position.y = 1.14;
    root.add(pelvis, spine);
    // Layered exposed ivory ribs + dark leather baldric
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.22 + r * 0.02, 0.042, 6, 12), mats.bone);
      rib.rotation.x = Math.PI / 2;
      rib.scale.set(1.25, 0.78, 1);
      rib.position.y = 1.0 + r * 0.16;
      root.add(rib);
    }
    for (const s of [-1, 1]) {
      const paul = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.darkIron);
      paul.scale.set(1.15, 0.72, 0.9);
      paul.position.set(s * 0.42, 1.44, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 5), mats.gold);
      spike.position.set(s * 0.56, 1.56, 0);
      spike.rotation.z = -s * 0.7;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 6), mats.bone);
      arm.position.set(s * 0.44, 1.12, 0.16);
      arm.rotation.x = -0.5;
      root.add(paul, spike, arm);
    }
    // Sculpted pale skull + recessed dark eye sockets + glowing amber pinpoint eyes
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.bone);
    skull.position.y = 1.78;
    skull.castShadow = true;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.22), mats.bone);
    jaw.position.set(0, 1.58, 0.09);
    const helmRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.04, 6, 12), mats.darkIron);
    helmRim.position.y = 1.88;
    helmRim.rotation.x = Math.PI / 2;
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 7), mats.darkIron);
    crest.position.y = 2.04;
    root.add(skull, jaw, helmRim, crest);
    const socketMat = new THREE.MeshBasicMaterial({ color: 0x090b10 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb342 });
    for (const s of [-1, 1]) {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), socketMat);
      sock.position.set(s * 0.09, 1.76, 0.19);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), eyeMat);
      eye.position.set(s * 0.09, 1.76, 0.24);
      root.add(sock, eye);
    }
    // Curved falchion + notched kite shield
    const falchion = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, 1.15, 0.18),
      new THREE.Vector3(0.5, 1.24, 0.85),
      new THREE.Vector3(0.36, 1.38, 1.48),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(falchion, 8, 0.055, 4, false), mats.steel));
    const shGeo = new THREE.ExtrudeGeometry(makeKiteShieldShape(0.26, 0.42), { depth: 0.07, bevelEnabled: false });
    const sh = new THREE.Mesh(shGeo, mats.darkIron);
    sh.position.set(-0.48, 1.16, 0.2);
    sh.rotation.y = Math.PI * 0.42;
    root.add(sh);
  } else if (type === 'wraith') {
    // Dreaded tattered Shadow Wraith: 10 curved shroud ribbons, hooded void, clawed hands, orbiting soul-wisps
    const shroud = new THREE.MeshStandardMaterial({
      color: 0x1b4e6a,
      emissive: 0x0a384e,
      emissiveIntensity: 0.95,
      roughness: 0.45,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.7, 8), new THREE.MeshBasicMaterial({ color: 0x060f18 }));
    inner.position.y = 1.28;
    root.add(inner);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.24, 1.92, Math.sin(a) * 0.24),
        new THREE.Vector3(Math.cos(a) * 0.42, 1.15, Math.sin(a) * 0.42),
        new THREE.Vector3(Math.cos(a + 0.25) * 0.62, 0.28 + (i % 3) * 0.14, Math.sin(a + 0.25) * 0.62),
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 7, 0.11, 5, false), shroud));
    }
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.64, 10), shroud);
    mantle.position.y = 1.9;
    // Draped bent reaper cowl (menacing curved dark hood, not a pointy wizard hat!)
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), shroud);
    hood.position.set(0, 2.18, -0.04);
    hood.scale.set(1.02, 1.18, 1.28);
    const hoodTail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 7), shroud);
    hoodTail.position.set(0, 2.3, -0.34);
    hoodTail.rotation.x = -1.05;
    const faceVoid = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0x02060a }));
    faceVoid.position.set(0, 2.04, 0.14);
    root.add(mantle, hood, hoodTail, faceVoid);

    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.05), mats.runeGlow);
      eye.position.set(s * 0.09, 2.04, 0.35);
      eye.rotation.z = -s * 0.3;
      // Floating skeletal clawed hand
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), mats.bone);
      hand.position.set(s * 0.56, 1.48, 0.42);
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.22, 4), mats.runeGlow);
        claw.position.set(s * 0.56 + c * 0.06, 1.42, 0.54);
        claw.rotation.x = Math.PI * 0.42;
        root.add(claw);
      }
      root.add(eye, hand);
    }
    for (let w = 0; w < 3; w++) {
      const a = (w / 3) * Math.PI * 2;
      const wisp = makeGlowSprite(mats, 0x52fff0, 1.45 + w * 0.32, 0.62, 0.62, 0.85);
      wisp.position.set(Math.cos(a) * 0.92, 1.45 + w * 0.32, Math.sin(a) * 0.92);
      root.add(wisp);
    }
    root.add(makeGlowSprite(mats, 0x42f5e0, 1.85, 2.5, 2.7, 0.38));
  } else if (type === 'acolyte') {
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x7c1c2e, emissive: 0x26080a, emissiveIntensity: 0.45, roughness: 0.72 });
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.58, 1.62, 10), robeMat);
    robe.position.y = 0.81;
    robe.castShadow = true;
    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 0.56), mats.gold);
    stole.position.set(0, 0.96, 0.04);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.64, 8), robeMat);
    hood.position.y = 1.96;
    hood.rotation.x = -0.15;
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.16), mats.gold);
    mask.position.set(0, 1.72, 0.18);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.45, 6), mats.gold);
    staff.position.set(0.48, 1.22, 0.22);
    staff.rotation.x = 0.16;
    const flame = makeFlameCluster(0xff6b20, 0.72);
    flame.position.set(0.48, 2.42, 0.42);
    root.add(robe, stole, hood, mask, staff, flame, makeGlowSprite(mats, 0xff7b28, 2.5, 1.6, 1.6, 0.55));
  } else if (type === 'warden') {
    // Monumental Cathedral-Tier Boss: molten furnace ribcage, hanging war-bells, mantle chains, crescent bell-halberd!
    for (const s of [-1, 1]) {
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 1.34, 10), mats.darkIron);
      greave.position.set(s * 0.46, 0.67, 0);
      greave.castShadow = true;
      const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.7, 0.74), mats.darkIron);
      tasset.position.set(s * 0.48, 1.2, 0);
      tasset.rotation.z = -s * 0.18;
      const tGold = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.11, 0.76), mats.gold);
      tGold.position.set(s * 0.48, 0.9, 0);
      tGold.rotation.z = -s * 0.18;
      root.add(greave, tasset, tGold);
    }
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.58, 0.56, 10), mats.gold);
    waist.position.y = 1.5;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 0.7, 1.62, 10), mats.darkIron);
    chest.position.y = 2.32;
    chest.castShadow = true;
    root.add(waist, chest);

    // Blazing molten furnace core visible between vertical wrought-iron rib bars!
    const furnace = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.88, 0.24),
      new THREE.MeshBasicMaterial({ color: 0xff8c28 })
    );
    furnace.position.set(0, 2.32, 0.82);
    const furnaceCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.56, 0.26),
      new THREE.MeshBasicMaterial({ color: 0xffe488 })
    );
    furnaceCore.position.set(0, 2.32, 0.84);
    root.add(furnace, furnaceCore, makeGlowSprite(mats, 0xff7a24, 2.32, 2.4, 2.2, 0.68));
    for (let b = -1; b <= 1; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.94, 0.12), mats.darkIron);
      bar.position.set(b * 0.22, 2.32, 0.95);
      root.add(bar);
    }
    // Crossed diagonal mantle chains
    for (const s of [-1, 1]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 6), mats.gold);
      chain.position.set(0, 2.4, 0.82);
      chain.rotation.z = s * 0.68;
      root.add(chain);
    }
    // Massive tiered pauldrons + hanging miniature brass war-bells!
    for (const s of [-1, 1]) {
      const paul = new THREE.Mesh(new THREE.SphereGeometry(0.66, 10, 8), mats.darkIron);
      paul.scale.set(1.16, 0.8, 1.0);
      paul.position.set(s * 1.18, 2.9, 0);
      paul.castShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.085, 6, 14), mats.gold);
      rim.position.set(s * 1.18, 2.78, 0);
      rim.rotation.x = Math.PI / 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.76, 6), mats.gold);
      spike.position.set(s * 1.56, 3.3, 0);
      spike.rotation.z = -s * 0.76;
      const bell = makeWarBell(mats, 0.92);
      bell.position.set(s * 1.38, 2.34, 0.16);
      root.add(paul, rim, spike, bell);
    }
    const cape = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.1, 4, 6), mats.cape);
    cape.position.set(0, 1.85, -0.86);
    cape.rotation.x = 0.28;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.45, 0.8, 10), mats.darkIron);
    head.position.y = 3.5;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.095, 6, 14), mats.gold);
    crown.position.y = 3.88;
    crown.rotation.x = Math.PI / 2;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.18), new THREE.MeshBasicMaterial({ color: 0xffb242 }));
    visor.position.set(0, 3.54, 0.36);
    root.add(cape, head, crown, visor);
    for (const s of [-1, 1]) {
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.42, 3.9, 0),
        new THREE.Vector3(s * 0.78, 4.35, -0.04),
        new THREE.Vector3(s * 0.62, 4.86, 0.14),
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 8, 0.11, 7, false), mats.gold));
    }
    // Giant swinging brass war-bell & glowing crescent halberd offset cleanly right of helm!
    const halberd = new THREE.Group();
    halberd.position.set(1.58, 2.28, 0.5);
    halberd.rotation.x = 0.42;
    halberd.rotation.z = -0.22;
    halberd.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 4.8, 8), mats.gold));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.12, 4), mats.steel);
    tip.position.y = 2.82;
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.18, 6, 14, Math.PI * 1.12), mats.steel);
    crescent.position.set(0, 1.9, 0.25);
    crescent.rotation.set(0, Math.PI * 0.5, -Math.PI * 0.56);
    const edgeGlow = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 6, 14, Math.PI * 1.12), new THREE.MeshBasicMaterial({ color: 0xff8c2a }));
    edgeGlow.position.set(0, 1.9, 0.25);
    edgeGlow.rotation.set(0, Math.PI * 0.5, -Math.PI * 0.56);
    const weaponBell = makeWarBell(mats, 1.25);
    weaponBell.position.set(0, 1.55, -0.36);
    halberd.add(tip, crescent, edgeGlow, weaponBell);
    root.add(halberd);

    const bossLight = new THREE.PointLight(0xff6b24, 24, 18, 1.35);
    bossLight.position.set(0, 2.8, 1.4);
    root.add(bossLight);
  }

  const ringRad = type === 'warden' ? 4.5 : 1.55;
  const teleRing = new THREE.Mesh(
    new THREE.PlaneGeometry(ringRad * 2, ringRad * 2),
    new THREE.MeshBasicMaterial({
      map: mats.dangerMap,
      color: type === 'wraith' ? 0x52f7e4 : 0xff5e28,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  teleRing.rotation.x = -Math.PI / 2;
  teleRing.position.y = 0.08;
  root.add(teleRing);
  return { root, teleRing };
}

export function createChestMesh(mats, opened = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.62, 0.84), mats.wood);
  body.position.y = 0.31;
  body.castShadow = true;
  g.add(body);
  for (const sx of [-0.38, 0.38]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.88), mats.gold);
    strap.position.set(sx, 0.32, 0);
    g.add(strap);
  }
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.62, -0.42);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 0.88), mats.wood);
  lid.position.set(0, 0.15, 0.42);
  lid.castShadow = true;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.9), mats.gold);
  trim.position.set(0, 0.05, 0.42);
  lidPivot.add(lid, trim);
  lidPivot.rotation.x = opened ? -1.42 : 0;
  const glow = makeGlowSprite(mats, 0xffd258, 1.15, 3.0, 3.2, opened ? 0.78 : 0);
  const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 6), mats.gold);
  coinPile.scale.set(1.35, 0.5, 0.9);
  coinPile.position.y = 0.64;
  coinPile.visible = opened;
  g.add(lidPivot, glow, coinPile);
  return { group: g, lidPivot, glow, coinPile };
}

export function createShrineMesh(mats, colorHex = 0x4df5df) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), mats.runeFloor);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.04;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.1, 0.62, 8), mats.pillar);
  plinth.position.y = 0.31;
  const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.065, 6, 16), mats.gold);
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = 0.62;
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 1.5, roughness: 0.1 })
  );
  crystal.position.y = 1.84;
  crystal.scale.set(0.72, 1.48, 0.72);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.045, 6, 24), new THREE.MeshBasicMaterial({ color: colorHex }));
  ring.position.y = 1.84;
  const light = new THREE.PointLight(colorHex, 22, 17, 1.4);
  light.position.y = 2.4;
  g.add(disc, plinth, goldTrim, crystal, ring, makeGlowSprite(mats, colorHex, 1.85, 3.6, 3.8, 0.56), light);
  return { group: g, disc, crystal, ring, light };
}

export function createLootMesh(kind, mats) {
  const g = new THREE.Group();
  if (kind === 'gold') {
    for (let i = 0; i < 4; i++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), mats.gold);
      coin.position.set((i - 1.5) * 0.14, 0.16 + (i % 2) * 0.12, i % 2 === 0 ? 0.1 : -0.1);
      coin.rotation.x = i === 1 ? Math.PI * 0.45 : 0.18;
      g.add(coin);
    }
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.44, 18),
      new THREE.MeshBasicMaterial({ color: 0xffd666, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.04;
    g.add(halo);
  } else if (kind === 'potion') {
    const flask = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xe63656, emissive: 0xa01830, emissiveIntensity: 0.95, roughness: 0.16 })
    );
    flask.position.y = 0.34;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 8), mats.gold);
    neck.position.y = 0.58;
    g.add(flask, neck, makeGlowSprite(mats, 0xff5572, 0.4, 1.2, 1.2, 0.48));
  } else if (kind === 'key') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14), mats.gold);
    bow.position.set(-0.14, 0.44, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.44, 6), mats.gold);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(0.18, 0.44, 0);
    g.add(bow, stem);
  } else {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0x5af7e4, emissive: 0x16c2b0, emissiveIntensity: 1.4, roughness: 0.08 })
    );
    gem.position.y = 0.56;
    gem.scale.set(0.85, 1.38, 0.85);
    g.add(gem, makeGlowSprite(mats, 0x5ef8e8, 0.68, 1.8, 2.2, 0.65));
  }
  return g;
}

export function createStairsMesh(mats) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.8), mats.gold);
  frame.position.y = 0.12;
  const well = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 2.3), new THREE.MeshBasicMaterial({ color: 0x081320 }));
  well.position.y = 0.13;
  g.add(frame, well);
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.46), mats.pillar);
    step.position.set(0, 0.14 - i * 0.1, 0.82 - i * 0.52);
    g.add(step);
  }
  g.add(makeGlowSprite(mats, 0x52f7e4, 1.4, 3.4, 3.6, 0.55));
  return g;
}
