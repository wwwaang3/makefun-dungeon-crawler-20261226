// Articulated Three.js builders for hero, sculpted monsters, grounded gothic arches, braziers, and props.
import * as THREE from '../vendor/three.module.min.js';

export function buildMaterials(textures) {
  return {
    floor: new THREE.MeshStandardMaterial({
      map: textures.floorMap,
      bumpMap: textures.floorBump,
      bumpScale: 0.08,
      roughnessMap: textures.floorRough,
      roughness: 0.52,
      metalness: 0.18,
    }),
    vaultFloor: new THREE.MeshStandardMaterial({
      map: textures.vaultFloor,
      bumpMap: textures.floorBump,
      bumpScale: 0.05,
      roughness: 0.3,
      metalness: 0.44,
    }),
    wall: new THREE.MeshStandardMaterial({
      map: textures.wallMap,
      bumpMap: textures.wallBump,
      bumpScale: 0.12,
      roughness: 0.78,
      metalness: 0.08,
    }),
    pillar: new THREE.MeshStandardMaterial({
      color: 0x8793a8,
      bumpMap: textures.wallBump,
      bumpScale: 0.07,
      roughness: 0.58,
      metalness: 0.15,
    }),
    darkIron: new THREE.MeshStandardMaterial({
      color: 0x353c48,
      roughness: 0.36,
      metalness: 0.84,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xe8b85a,
      roughness: 0.24,
      metalness: 0.88,
      emissive: 0x422a06,
      emissiveIntensity: 0.38,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xc2d0e6,
      roughness: 0.22,
      metalness: 0.88,
    }),
    wood: new THREE.MeshStandardMaterial({
      map: textures.woodMap,
      roughness: 0.74,
      metalness: 0.08,
    }),
    cape: new THREE.MeshStandardMaterial({
      color: 0x991c30,
      roughness: 0.76,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    bone: new THREE.MeshStandardMaterial({
      color: 0xe5dac2,
      roughness: 0.6,
      metalness: 0.05,
    }),
    banner: new THREE.MeshStandardMaterial({
      map: textures.bannerMap,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
      alphaTest: 0.05,
    }),
    carpet: new THREE.MeshStandardMaterial({
      map: textures.carpetMap,
      roughness: 0.86,
      metalness: 0.04,
    }),
    windowGlass: new THREE.MeshBasicMaterial({
      map: textures.windowMap,
    }),
    glowMap: textures.glowMap,
    dangerMap: textures.dangerMap,
    slashMap: textures.slashMap,
    emberGlow: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    runeGlow: new THREE.MeshBasicMaterial({ color: 0x4df5df }),
    runeFloor: new THREE.MeshBasicMaterial({
      map: textures.runeMap,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}

function makeFlameCluster(colorHex = 0xff9830, scale = 1.0) {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const midMat = new THREE.MeshBasicMaterial({
    color: 0xffcf5a,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });

  const specs = [
    [0, 0.38, 0, 0.24, 0.85, 0, 0, outerMat],
    [-0.12, 0.28, 0.06, 0.16, 0.62, 0.2, 0.14, midMat],
    [0.12, 0.3, -0.05, 0.15, 0.58, -0.18, -0.12, midMat],
    [0, 0.24, 0, 0.11, 0.44, 0, 0, coreMat],
  ];
  for (const [x, y, z, r, h, rx, rz, mat] of specs) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    t.position.set(x, y, z);
    t.rotation.set(rx, 0, rz);
    g.add(t);
  }
  g.scale.setScalar(scale);
  return g;
}

export function createFlutedPillar(mats, height = 7.4) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 1.22), mats.pillar);
  plinth.position.y = 0.29;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.3, 12), mats.gold);
  baseRing.position.y = 0.72;
  g.add(baseRing);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.44, height - 1.5, 12), mats.pillar);
  shaft.position.y = 0.86 + (height - 1.5) * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const midBand = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.05, 8, 16), mats.gold);
  midBand.rotation.x = Math.PI / 2;
  midBand.position.y = height * 0.46;
  g.add(midBand);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.56, 1.24), mats.pillar);
  cap.position.y = height - 0.28;
  cap.castShadow = true;
  g.add(cap);
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 1.3), mats.gold);
  capGold.position.y = height - 0.56;
  g.add(capGold);

  // Sconce with layered flame + soft glow halo
  const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.54, 6), mats.darkIron);
  bracket.rotation.z = Math.PI / 2;
  bracket.position.set(0.55, 2.75, 0);
  g.add(bracket);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.07, 0.22, 8), mats.gold);
  cup.position.set(0.78, 2.86, 0);
  g.add(cup);
  const flame = makeFlameCluster(0xff9428, 0.52);
  flame.position.set(0.78, 2.94, 0);
  g.add(flame);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mats.glowMap,
      color: 0xffb454,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.set(0.78, 3.16, 0);
  halo.scale.set(1.5, 1.5, 1);
  g.add(halo);

  return { group: g, flame };
}

// Grounded Gothic rib arch spanning cleanly between two pillar coordinates (x1,z1) -> (x2,z2)!
export function createSpanningArch(mats, x1, z1, x2, z2, springY = 5.4, crownLift = 2.6) {
  const g = new THREE.Group();
  const mx = (x1 + x2) * 0.5;
  const mz = (z1 + z2) * 0.5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x1, springY, z1),
    new THREE.Vector3(x1 * 0.72 + mx * 0.28, springY + crownLift * 0.62, z1 * 0.72 + mz * 0.28),
    new THREE.Vector3(mx, springY + crownLift, mz),
    new THREE.Vector3(x2 * 0.72 + mx * 0.28, springY + crownLift * 0.62, z2 * 0.72 + mz * 0.28),
    new THREE.Vector3(x2, springY, z2),
  ]);
  const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.24, 8, false), mats.pillar);
  arch.castShadow = true;
  g.add(arch);

  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.52), mats.gold);
  keystone.position.set(mx, springY + crownLift, mz);
  g.add(keystone);
  return g;
}

export function createBrazier(mats, colorHex = 0xff942c) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 0.34, 8), mats.pillar);
  base.position.y = 0.17;
  base.castShadow = true;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.94, 8), mats.darkIron);
  stem.position.y = 0.78;
  stem.castShadow = true;
  g.add(stem);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.26, 0.34, 10), mats.gold);
  bowl.position.y = 1.32;
  bowl.castShadow = true;
  g.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 14), mats.darkIron);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.48;
  g.add(rim);

  const coals = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  coals.position.y = 1.36;
  g.add(coals);

  const flame = makeFlameCluster(colorHex, 1.08);
  flame.position.y = 1.44;
  g.add(flame);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mats.glowMap,
      color: colorHex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 1.98;
  halo.scale.set(2.9, 2.9, 1);
  g.add(halo);

  const light = new THREE.PointLight(colorHex, 15, 16, 1.5);
  light.position.set(0, 2.4, 0);
  g.add(light);

  return { group: g, flame, halo, light };
}

export function createChandelier(mats) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6), mats.darkIron);
  chain.position.y = 1.5;
  g.add(chain);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 8, 22), mats.gold);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 1.55;
    const z = Math.sin(a) * 1.55;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 5), mats.darkIron);
    spoke.rotation.z = Math.PI / 2;
    spoke.rotation.y = -a;
    spoke.position.set(x * 0.5, 0.06, z * 0.5);
    g.add(spoke);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.28, 6), mats.bone);
    candle.position.set(x, 0.16, z);
    g.add(candle);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: mats.glowMap,
        color: 0xffc668,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.set(x, 0.42, z);
    halo.scale.set(0.9, 0.9, 1);
    g.add(halo);
  }
  return g;
}

export function createBarrelProp(mats) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.92, 10), mats.wood);
  body.position.y = 0.46;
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
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.76, 8), mats.darkIron);
  leftLeg.position.set(-0.18, 0.38, 0);
  leftLeg.castShadow = true;
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.18;
  root.add(leftLeg, rightLeg);

  const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), mats.steel);
  lBoot.position.set(-0.18, 0.07, 0.06);
  const rBoot = lBoot.clone();
  rBoot.position.x = 0.18;
  root.add(lBoot, rBoot);

  // Armored cuirass + layered crimson tabard
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.88, 10), mats.steel);
  torso.position.y = 1.14;
  torso.castShadow = true;
  root.add(torso);
  const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.76, 0.54), mats.cape);
  tabard.position.set(0, 0.86, 0.02);
  root.add(tabard);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 10), mats.gold);
  belt.position.y = 0.8;
  root.add(belt);

  // Flared knight pauldrons with gold crest trim
  for (const s of [-1, 1]) {
    const paul = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), mats.steel);
    paul.position.set(s * 0.45, 1.48, 0);
    paul.scale.set(1.08, 0.8, 1.0);
    paul.castShadow = true;
    root.add(paul);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.038, 6, 14), mats.gold);
    rim.position.set(s * 0.45, 1.42, 0);
    rim.rotation.x = Math.PI / 2;
    root.add(rim);
  }

  // Greathelm + glowing cyan visor + crimson horsehair plume
  const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.42, 10), mats.steel);
  helm.position.y = 1.84;
  helm.castShadow = true;
  root.add(helm);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.steel);
  dome.position.y = 2.02;
  root.add(dome);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.075, 0.08), new THREE.MeshBasicMaterial({ color: 0x62f7e8 }));
  visor.position.set(0, 1.86, 0.22);
  root.add(visor);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.62, 8), mats.cape);
  plume.position.set(0, 2.3, -0.1);
  plume.rotation.x = -0.45;
  root.add(plume);

  // Flowing cloak
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.48, 4, 6), mats.cape);
  cape.position.set(0, 0.96, -0.38);
  cape.rotation.x = 0.28;
  cape.castShadow = true;
  root.add(cape);

  // Warm hip lantern + halo
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.emberGlow);
  lantern.position.set(-0.44, 0.88, 0.28);
  root.add(lantern);
  const heroLight = new THREE.PointLight(0xffb456, 16, 14, 1.4);
  heroLight.position.set(-0.35, 1.85, 0.45);
  root.add(heroLight);

  // Heater Shield
  const shieldPivot = new THREE.Group();
  shieldPivot.position.set(-0.56, 1.2, 0.22);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.64), mats.steel);
  sb.castShadow = true;
  const sc1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.1), mats.gold);
  const sc2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.52), mats.gold);
  shieldPivot.add(sb, sc1, sc2);
  shieldPivot.rotation.y = Math.PI * 0.44;
  root.add(shieldPivot);

  // Runed Greatsword
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.56, 1.24, 0.16);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), mats.darkIron);
  hilt.rotation.x = Math.PI / 2;
  hilt.position.z = 0.18;
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.1), mats.gold);
  cross.position.z = 0.36;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.045, 1.85),
    new THREE.MeshStandardMaterial({
      color: 0xdff2ff,
      emissive: 0x30a0b8,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.92,
    })
  );
  blade.position.z = 1.26;
  blade.castShadow = true;
  weaponPivot.add(hilt, cross, blade);
  root.add(weaponPivot);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.76, 30),
    new THREE.MeshBasicMaterial({ color: 0xf4c55c, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  root.add(aura);

  return { root, weaponPivot, shieldPivot, cape, leftLeg, rightLeg, lantern, aura };
}

export function createEnemyMesh(type, mats) {
  const root = new THREE.Group();

  if (type === 'skeleton') {
    // Armored Crypt Knight with tassets, ribplate, horned helm, kite shield & saber
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 0.55, 8), mats.darkIron);
    skirt.position.y = 0.52;
    skirt.castShadow = true;
    root.add(skirt);

    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.58, 6), mats.bone);
      leg.position.set(s * 0.17, 0.29, 0);
      root.add(leg);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), mats.darkIron);
      knee.position.set(s * 0.17, 0.34, 0.06);
      root.add(knee);
    }

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.78, 8), mats.darkIron);
    chest.position.y = 1.12;
    chest.castShadow = true;
    root.add(chest);
    const ribTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.52), mats.bone);
    ribTrim.position.set(0, 1.14, 0.06);
    root.add(ribTrim);

    for (const s of [-1, 1]) {
      const paul = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.32, 6), mats.darkIron);
      paul.position.set(s * 0.44, 1.44, 0);
      paul.rotation.z = -s * 0.7;
      root.add(paul);
    }

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.bone);
    skull.position.y = 1.76;
    skull.castShadow = true;
    root.add(skull);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), mats.bone);
    jaw.position.set(0, 1.58, 0.08);
    root.add(jaw);
    const helmCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.36, 8), mats.darkIron);
    helmCap.position.y = 1.98;
    root.add(helmCap);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffae3d });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), eyeMat);
      eye.position.set(s * 0.09, 1.76, 0.2);
      root.add(eye);
    }

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 1.45), mats.steel);
    blade.position.set(0.48, 1.18, 0.58);
    blade.rotation.y = -0.18;
    blade.castShadow = true;
    root.add(blade);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.56), mats.darkIron);
    shield.position.set(-0.46, 1.12, 0.18);
    shield.castShadow = true;
    root.add(shield);
    const shCross = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.08), mats.gold);
    shCross.position.set(-0.46, 1.12, 0.18);
    root.add(shCross);
  } else if (type === 'wraith') {
    // Dreaded tattered spectral Bell Wraith (flaring mantle, deep hood, angled soul-eye slits)
    const shroudMat = new THREE.MeshStandardMaterial({
      color: 0x1c4b66,
      emissive: 0x0b3a4f,
      emissiveIntensity: 0.92,
      roughness: 0.5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const innerCore = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.85, 8),
      new THREE.MeshBasicMaterial({ color: 0x071018 })
    );
    innerCore.position.y = 1.18;
    root.add(innerCore);
    // Flaring jagged cloak tails around base
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.95, 4), shroudMat);
      tail.position.set(Math.cos(a) * 0.34, 1.16, Math.sin(a) * 0.34);
      tail.rotation.z = -Math.cos(a) * 0.22;
      tail.rotation.x = Math.sin(a) * 0.22;
      root.add(tail);
    }
    const shoulders = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.72, 8), shroudMat);
    shoulders.position.y = 1.88;
    root.add(shoulders);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.88, 8), shroudMat);
    hood.position.set(0, 2.38, -0.06);
    hood.rotation.x = -0.34;
    root.add(hood);
    const faceVoid = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0x03060a }));
    faceVoid.position.set(0, 2.04, 0.14);
    root.add(faceVoid);

    // Fierce slanted cyan eye slits (no round cartoon eyes!)
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x62fff0 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.05), glowMat);
      eye.position.set(s * 0.09, 2.04, 0.34);
      eye.rotation.z = -s * 0.28;
      root.add(eye);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glowMat);
      orb.position.set(s * 0.62, 1.54, 0.3);
      root.add(orb);
    }
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: mats.glowMap,
        color: 0x45f5e0,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.y = 1.82;
    halo.scale.set(2.4, 2.6, 1);
    root.add(halo);
  } else if (type === 'acolyte') {
    const robeMat = new THREE.MeshStandardMaterial({
      color: 0x7c1d2e,
      emissive: 0x26080a,
      emissiveIntensity: 0.45,
      roughness: 0.72,
    });
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.56, 1.58, 10), robeMat);
    robe.position.y = 0.79;
    robe.castShadow = true;
    root.add(robe);
    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 0.56), mats.gold);
    stole.position.set(0, 0.96, 0.04);
    root.add(stole);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 8), robeMat);
    hood.position.y = 1.94;
    hood.rotation.x = -0.15;
    root.add(hood);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.16), mats.gold);
    mask.position.set(0, 1.72, 0.18);
    root.add(mask);

    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.4, 6), mats.gold);
    staff.position.set(0.48, 1.2, 0.22);
    staff.rotation.x = 0.16;
    root.add(staff);
    const flame = makeFlameCluster(0xff6b20, 0.68);
    flame.position.set(0.48, 2.38, 0.42);
    root.add(flame);
  } else if (type === 'warden') {
    // Monumental Cathedral-Armored Bell-Warden Colossus
    for (const s of [-1, 1]) {
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 1.32, 10), mats.darkIron);
      greave.position.set(s * 0.46, 0.66, 0);
      greave.castShadow = true;
      root.add(greave);
      const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.72), mats.darkIron);
      tasset.position.set(s * 0.48, 1.18, 0);
      tasset.rotation.z = -s * 0.18;
      root.add(tasset);
      const tGold = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.74), mats.gold);
      tGold.position.set(s * 0.48, 0.9, 0);
      tGold.rotation.z = -s * 0.18;
      root.add(tGold);
    }

    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 0.58, 10), mats.gold);
    waist.position.y = 1.48;
    root.add(waist);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.68, 1.56, 10), mats.darkIron);
    chest.position.y = 2.28;
    chest.castShadow = true;
    root.add(chest);

    // Molten barred chest furnace
    const furnace = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.76, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xff7024 })
    );
    furnace.position.set(0, 2.26, 0.78);
    root.add(furnace);
    for (let b = -1; b <= 1; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.28), mats.darkIron);
      bar.position.set(b * 0.2, 2.26, 0.8);
      root.add(bar);
    }

    // Layered horned pauldrons + dangling golden bell emblems
    for (const s of [-1, 1]) {
      const paul = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), mats.darkIron);
      paul.scale.set(1.15, 0.8, 1.0);
      paul.position.set(s * 1.12, 2.86, 0);
      paul.castShadow = true;
      root.add(paul);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 6), mats.gold);
      spike.position.set(s * 1.48, 3.24, 0);
      spike.rotation.z = -s * 0.78;
      root.add(spike);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 6, 14), mats.gold);
      rim.position.set(s * 1.12, 2.74, 0);
      rim.rotation.x = Math.PI / 2;
      root.add(rim);
    }

    const cape = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.0, 4, 6), mats.cape);
    cape.position.set(0, 1.82, -0.82);
    cape.rotation.x = 0.28;
    root.add(cape);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.78, 10), mats.darkIron);
    head.position.y = 3.44;
    root.add(head);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 6, 14), mats.gold);
    crown.position.y = 3.82;
    crown.rotation.x = Math.PI / 2;
    root.add(crown);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffa638 });
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.96, 7), mats.gold);
      horn.position.set(s * 0.48, 4.18, 0.04);
      horn.rotation.z = -s * 0.48;
      root.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), eyeMat);
      eye.position.set(s * 0.16, 3.5, 0.36);
      root.add(eye);
    }

    // Properly sculpted crescent halberd blade angled menacingly!
    const halberd = new THREE.Group();
    halberd.position.set(1.26, 2.25, 0.55);
    halberd.rotation.x = 0.58;
    halberd.rotation.z = 0.18;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 4.6, 8), mats.gold);
    halberd.add(pole);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.05, 4), mats.steel);
    tip.position.y = 2.68;
    halberd.add(tip);
    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.16, 6, 12, Math.PI * 1.1),
      mats.steel
    );
    crescent.position.set(0, 1.85, 0.25);
    crescent.rotation.y = Math.PI * 0.5;
    crescent.rotation.z = -Math.PI * 0.55;
    halberd.add(crescent);
    const edgeGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.055, 6, 14, Math.PI * 1.1),
      new THREE.MeshBasicMaterial({ color: 0xff8828 })
    );
    edgeGlow.position.set(0, 1.85, 0.25);
    edgeGlow.rotation.y = Math.PI * 0.5;
    edgeGlow.rotation.z = -Math.PI * 0.55;
    halberd.add(edgeGlow);
    root.add(halberd);

    const bossLight = new THREE.PointLight(0xff6b24, 24, 18, 1.35);
    bossLight.position.set(0, 2.8, 1.4);
    root.add(bossLight);
  }

  // Telegraph ring under enemy (molten danger ring for boss, crisp warning circle for foes!)
  const ringRad = type === 'warden' ? 4.4 : 1.55;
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
  g.add(lidPivot);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mats.glowMap,
      color: 0xffd258,
      transparent: true,
      opacity: opened ? 0.72 : 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.position.y = 1.1;
  glow.scale.set(2.8, 3.0, 1);
  g.add(glow);

  const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 6), mats.gold);
  coinPile.scale.set(1.35, 0.48, 0.88);
  coinPile.position.y = 0.64;
  coinPile.visible = opened;
  g.add(coinPile);

  return { group: g, lidPivot, glow, coinPile };
}

export function createShrineMesh(mats, colorHex = 0x4df5df) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), mats.runeFloor);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.04;
  g.add(disc);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.08, 0.62, 8), mats.pillar);
  plinth.position.y = 0.31;
  g.add(plinth);
  const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.065, 6, 16), mats.gold);
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = 0.62;
  g.add(goldTrim);
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.5,
      roughness: 0.1,
      metalness: 0.3,
    })
  );
  crystal.position.y = 1.84;
  crystal.scale.set(0.72, 1.48, 0.72);
  g.add(crystal);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.045, 6, 24),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  ring.position.y = 1.84;
  g.add(ring);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mats.glowMap,
      color: colorHex,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 1.85;
  halo.scale.set(3.4, 3.8, 1);
  g.add(halo);
  const light = new THREE.PointLight(colorHex, 22, 17, 1.4);
  light.position.y = 2.4;
  g.add(light);
  return { group: g, disc, crystal, ring, light };
}

export function createLootMesh(kind, mats) {
  const g = new THREE.Group();
  if (kind === 'gold') {
    for (let i = 0; i < 4; i++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), mats.gold);
      coin.position.set((i - 1.5) * 0.14, 0.16 + (i % 2) * 0.12, (i % 2 === 0 ? 0.1 : -0.1));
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
      new THREE.MeshStandardMaterial({
        color: 0xe63656,
        emissive: 0xa01830,
        emissiveIntensity: 0.95,
        roughness: 0.16,
      })
    );
    flask.position.y = 0.34;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 8), mats.gold);
    neck.position.y = 0.58;
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: mats.glowMap,
        color: 0xff5572,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.position.y = 0.4;
    glow.scale.set(1.2, 1.2, 1);
    g.add(flask, neck, glow);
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
      new THREE.MeshStandardMaterial({
        color: 0x5af7e4,
        emissive: 0x16c2b0,
        emissiveIntensity: 1.4,
        roughness: 0.08,
      })
    );
    gem.position.y = 0.56;
    gem.scale.set(0.85, 1.38, 0.85);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: mats.glowMap,
        color: 0x5ef8e8,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.y = 0.68;
    halo.scale.set(1.8, 2.2, 1);
    g.add(gem, halo);
  }
  return g;
}

export function createStairsMesh(mats) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.8), mats.gold);
  frame.position.y = 0.12;
  g.add(frame);
  const well = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 2.3), new THREE.MeshBasicMaterial({ color: 0x081320 }));
  well.position.y = 0.13;
  g.add(well);
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.46), mats.pillar);
    step.position.set(0, 0.14 - i * 0.1, 0.82 - i * 0.52);
    g.add(step);
  }
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mats.glowMap,
      color: 0x52f7e4,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.position.y = 1.4;
  glow.scale.set(3.4, 3.6, 1);
  g.add(glow);
  return g;
}
