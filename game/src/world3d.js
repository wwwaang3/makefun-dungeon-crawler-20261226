// Three.js scene builder, lighting rig, soft spark sprites, slash crescent, and grounded gothic vaults.
import * as THREE from '../vendor/three.module.min.js';
import { GRID_H, GRID_W, PALETTE, ROOM_KIND, TILE, TILE_SIZE, WALL_HEIGHT } from './config.js';
import { gridToWorld } from './dungeon.js';
import {
  buildMaterials,
  createBarrelProp,
  createBrazier,
  createChandelier,
  createChestMesh,
  createEnemyMesh,
  createFlutedPillar,
  createHeroMesh,
  createLancetWindow,
  createLootMesh,
  createOctagonalDais,
  createSarcophagus,
  createShatteredBell,
  createShrineMesh,
  createSpanningArch,
  createStairsMesh,
  createTreasureHoard,
  createWallAlcove,
} from './meshes.js';
import { createTextures } from './textures.js';

export function createWorld3D(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d16);
  scene.fog = new THREE.FogExp2(0x090d16, 0.024);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.5, 110);
  const textures = createTextures(101);
  const mats = buildMaterials(textures);

  // Moody dark-fantasy shadow contrast: low indigo twilight fill vs crisp moonlight key shadow!
  const hemi = new THREE.HemisphereLight(0x4f78b8, 0x241610, 0.34);
  scene.add(hemi);

  const moonDir = new THREE.DirectionalLight(0x7cb4f8, 0.72);
  moonDir.position.set(-16, 26, -12);
  moonDir.castShadow = true;
  moonDir.shadow.mapSize.set(2048, 2048);
  moonDir.shadow.bias = -0.0005;
  moonDir.shadow.camera.near = 2;
  moonDir.shadow.camera.far = 85;
  const sd = 34;
  moonDir.shadow.camera.left = -sd;
  moonDir.shadow.camera.right = sd;
  moonDir.shadow.camera.top = sd;
  moonDir.shadow.camera.bottom = -sd;
  scene.add(moonDir);

  const levelGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  scene.add(levelGroup, dynamicGroup);

  const hero = createHeroMesh(mats);
  dynamicGroup.add(hero.root);

  // Curved tapered energy slash ribbon (uses canvas radial gradient — zero opaque white pie!)
  const slashGeo = new THREE.PlaneGeometry(5.8, 5.8);
  const slashMat = new THREE.MeshBasicMaterial({
    map: textures.slashMap,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashArc = new THREE.Mesh(slashGeo, slashMat);
  slashArc.rotation.x = -Math.PI / 2;
  slashArc.position.y = 1.32;
  dynamicGroup.add(slashArc);

  // Engraved arcane shockwave ring mesh
  const novaGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const novaMat = new THREE.MeshBasicMaterial({
    map: textures.runeMap,
    color: 0x5ef8e8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const novaRing = new THREE.Mesh(novaGeo, novaMat);
  novaRing.rotation.x = -Math.PI / 2;
  novaRing.position.y = 0.24;
  dynamicGroup.add(novaRing);

  // Soft glowing ambient dust motes
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = ((i * 73) % 80) - 40;
    dustPos[i * 3 + 1] = 0.8 + ((i * 19) % 66) * 0.1;
    dustPos[i * 3 + 2] = ((i * 53) % 68) - 34;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: textures.glowMap,
    color: 0xffe4aa,
    size: 0.34,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let braziers = [];
  let sconceFlames = [];
  let spikeMeshes = [];
  let gateMeshes = [];
  let chestMeshes = new Map();
  let shrineMeshes = new Map();
  let enemyMeshes = new Map();
  let lootMeshes = new Map();
  let particles = [];

  function clearGroup(grp) {
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

  function buildLevel(dungeon) {
    clearGroup(levelGroup);
    braziers = [];
    sconceFlames = [];
    spikeMeshes = [];
    gateMeshes = [];
    chestMeshes.clear();
    shrineMeshes.clear();

    const floorGeo = new THREE.BoxGeometry(TILE_SIZE, 0.2, TILE_SIZE);
    const wallGeo = new THREE.BoxGeometry(TILE_SIZE, WALL_HEIGHT, TILE_SIZE);
    const trimGeo = new THREE.BoxGeometry(TILE_SIZE + 0.06, 0.36, TILE_SIZE + 0.06);

    const floorCoords = [];
    const vaultCoords = [];
    const wallCoords = [];

    for (let ty = 0; ty < GRID_H; ty++) {
      for (let tx = 0; tx < GRID_W; tx++) {
        const t = dungeon.tiles[ty * GRID_W + tx];
        if (t === TILE.VOID) continue;
        const pos = gridToWorld(tx, ty);
        if (t === TILE.WALL) {
          wallCoords.push(pos);
        } else if (t === TILE.VAULT_FLOOR) {
          vaultCoords.push(pos);
        } else {
          floorCoords.push(pos);
          if (t === TILE.SPIKE) {
            const sg = new THREE.Group();
            const plate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 1.55), mats.darkIron);
            plate.position.y = 0.04;
            sg.add(plate);
            const blades = new THREE.Group();
            for (let sx = -1; sx <= 1; sx++) {
              for (let sz = -1; sz <= 1; sz++) {
                const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.72, 6), mats.steel);
                cone.position.set(sx * 0.44, 0.3, sz * 0.44);
                blades.add(cone);
              }
            }
            sg.add(blades);
            sg.position.set(pos.x, 0, pos.z);
            levelGroup.add(sg);
            spikeMeshes.push({ tx, ty, blades });
          } else if (t === TILE.GATE_LOCKED) {
            const gate = new THREE.Group();
            for (let i = -2; i <= 2; i++) {
              const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 6), mats.darkIron);
              bar.position.set(i * 0.38, 2.4, 0);
              gate.add(bar);
            }
            const cross = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 0.16), mats.gold);
            cross.position.y = 2.6;
            gate.add(cross);
            gate.position.set(pos.x, 0, pos.z);
            levelGroup.add(gate);
            gateMeshes.push({ tx, ty, mesh: gate });
          } else if (t === TILE.STAIRS) {
            const st = createStairsMesh(mats);
            st.position.set(pos.x, 0, pos.z);
            levelGroup.add(st);
          }
        }
      }
    }

    const dummy = new THREE.Object3D();
    const floorInst = new THREE.InstancedMesh(floorGeo, mats.floor, Math.max(1, floorCoords.length));
    floorInst.receiveShadow = true;
    floorCoords.forEach((p, i) => {
      dummy.position.set(p.x, -0.1, p.z);
      dummy.updateMatrix();
      floorInst.setMatrixAt(i, dummy.matrix);
    });
    levelGroup.add(floorInst);

    if (vaultCoords.length > 0) {
      const vaultInst = new THREE.InstancedMesh(floorGeo, mats.vaultFloor, vaultCoords.length);
      vaultInst.receiveShadow = true;
      vaultCoords.forEach((p, i) => {
        dummy.position.set(p.x, -0.1, p.z);
        dummy.updateMatrix();
        vaultInst.setMatrixAt(i, dummy.matrix);
      });
      levelGroup.add(vaultInst);
    }

    const wallInst = new THREE.InstancedMesh(wallGeo, mats.wall, Math.max(1, wallCoords.length));
    wallInst.castShadow = true;
    wallInst.receiveShadow = true;
    const capInst = new THREE.InstancedMesh(trimGeo, mats.pillar, Math.max(1, wallCoords.length));
    wallCoords.forEach((p, i) => {
      dummy.position.set(p.x, WALL_HEIGHT * 0.5, p.z);
      dummy.updateMatrix();
      wallInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, WALL_HEIGHT + 0.14, p.z);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    });
    levelGroup.add(wallInst, capInst);

    // Room architecture: grounded arches connecting pillars, stained-glass lancets, carpets, barrels.
    for (const r of dungeon.rooms) {
      const center = gridToWorld(r.cx, r.cy);
      const roomLightColor = r.kind === ROOM_KIND.VAULT ? 0x4df5df : r.kind === ROOM_KIND.BOSS ? 0xff7038 : 0xffaa48;

      const pillarWorld = [];
      for (const p of r.pillars) {
        const pos = gridToWorld(p.tx, p.ty);
        const pil = createFlutedPillar(mats, WALL_HEIGHT);
        pil.group.position.set(pos.x, 0, pos.z);
        levelGroup.add(pil.group);
        sconceFlames.push(pil.flame);
        pillarWorld.push({ ...p, wx: pos.x, wz: pos.z });
      }

      // Connect matching pillar pairs along X with grounded gothic arches!
      for (let i = 0; i < pillarWorld.length; i += 2) {
        if (pillarWorld[i + 1]) {
          const a = pillarWorld[i];
          const b = pillarWorld[i + 1];
          levelGroup.add(createSpanningArch(mats, a.wx, a.wz, b.wx, b.wz, WALL_HEIGHT - 0.55, 2.35));
        }
      }

      // Cathedral crimson-gold carpet runners in Entrance, Vault & Boss Sanctum
      if (r.kind === ROOM_KIND.ENTRANCE || r.kind === ROOM_KIND.VAULT || r.kind === ROOM_KIND.BOSS) {
        const runner = new THREE.Mesh(
          new THREE.PlaneGeometry(3.2, (r.h - 3) * TILE_SIZE),
          mats.carpet
        );
        runner.rotation.x = -Math.PI / 2;
        runner.position.set(center.x, 0.02, center.z + 0.4);
        runner.receiveShadow = true;
        levelGroup.add(runner);
      }

      // Pointed Gothic stained-glass lancets OR grand circular Rose Window in the Vault Sanctuary!
      const northWallZ = gridToWorld(r.cx, r.y - 1).z + TILE_SIZE * 0.52;
      if (r.kind === ROOM_KIND.VAULT) {
        const rose = new THREE.Group();
        rose.add(new THREE.Mesh(new THREE.CircleGeometry(2.75, 28), mats.roseGlass));
        const rim = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.24, 8, 28), mats.pillar);
        rose.add(rim);
        const roseLight = new THREE.PointLight(0x52c2ff, 18, 15, 1.5);
        roseLight.position.z = 1.6;
        rose.add(roseLight);
        rose.position.set(center.x, 4.7, northWallZ + 0.08);
        levelGroup.add(rose);

        const dais = createOctagonalDais(mats);
        dais.position.set(center.x, 0, center.z - 2.4);
        levelGroup.add(dais);
      } else {
        const winOffsets = r.kind === ROOM_KIND.ENTRANCE ? [-3.4, 3.4] : r.kind === ROOM_KIND.BOSS ? [-4.4, 4.4] : [0];
        for (const ox of winOffsets) {
          const wf = createLancetWindow(mats);
          wf.position.set(center.x + ox, 4.45, northWallZ + 0.06);
          levelGroup.add(wf);
        }
      }

      // Recessed buttressed iron-grate crypt alcoves + stone sarcophagi replacing plain flat walls!
      const westWallX = gridToWorld(r.x - 1, r.cy).x + TILE_SIZE * 0.54;
      const eastWallX = gridToWorld(r.x + r.w, r.cy).x - TILE_SIZE * 0.54;
      for (const [rx, rz, rotY] of [
        [westWallX, center.z - 2.6, Math.PI * 0.5],
        [westWallX, center.z + 2.6, Math.PI * 0.5],
        [eastWallX, center.z - 2.6, -Math.PI * 0.5],
        [eastWallX, center.z + 2.6, -Math.PI * 0.5],
      ]) {
        const alc = createWallAlcove(mats);
        alc.position.set(rx, 0, rz);
        alc.rotation.y = rotY;
        levelGroup.add(alc);
      }
      if (r.kind === ROOM_KIND.ENTRANCE || r.kind === ROOM_KIND.BOSS) {
        for (const sx of [-r.w * 0.36 * TILE_SIZE, r.w * 0.36 * TILE_SIZE]) {
          const sarc = createSarcophagus(mats);
          sarc.position.set(center.x + sx, 0, center.z + 1.8);
          levelGroup.add(sarc);
        }
      }
      if (r.kind === ROOM_KIND.BOSS) {
        const bell = createShatteredBell(mats);
        bell.position.set(center.x, WALL_HEIGHT + 0.6, center.z - 0.8);
        levelGroup.add(bell);
        const lavaDecal = new THREE.Mesh(
          new THREE.PlaneGeometry(10.5, 10.5),
          new THREE.MeshBasicMaterial({ map: textures.lavaRuneMap, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        lavaDecal.rotation.x = -Math.PI / 2;
        lavaDecal.position.set(center.x, 0.035, center.z - 0.8);
        levelGroup.add(lavaDecal);
      }

      // Overflowing gold/chalice/gem treasure hoards seated cleanly ON TOP of the octagonal dais tiers!
      if (r.kind === ROOM_KIND.VAULT) {
        for (const [hx, hy, hz] of [
          [-2.0, 0.72, -1.8], [2.0, 0.72, -1.8],
          [-3.4, 0.36, -0.4], [3.4, 0.36, -0.4],
          [-4.2, 0, 1.4], [4.0, 0, 1.2],
        ]) {
          const hoard = createTreasureHoard(mats);
          hoard.position.set(center.x + hx, hy, center.z + hz);
          levelGroup.add(hoard);
        }
      }

      // Decorative wooden barrels tucked in safe room corners
      const cornerSpots = [
        [r.x + 1, r.y + r.h - 2],
        [r.x + r.w - 2, r.y + r.h - 2],
      ];
      for (const [bx, by] of cornerSpots) {
        if (r.kind === ROOM_KIND.HALL && bx === r.x + 1) continue;
        const bp = gridToWorld(bx, by);
        const barrel = createBarrelProp(mats);
        barrel.position.set(bp.x, 0, bp.z);
        levelGroup.add(barrel);
      }

      if (r.kind === ROOM_KIND.ENTRANCE) {
        const chand = createChandelier(mats);
        chand.position.set(center.x, WALL_HEIGHT - 2.0, center.z - 0.8);
        levelGroup.add(chand);
      }

      for (const b of r.braziers) {
        const pos = gridToWorld(b.tx, b.ty);
        const bz = createBrazier(mats, roomLightColor);
        bz.group.position.set(pos.x, 0, pos.z);
        levelGroup.add(bz.group);
        // Ambient rising warm ember sparks hovering above each brazier
        const embers = [];
        for (let k = 0; k < 4; k++) {
          const em = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: textures.glowMap,
              color: roomLightColor,
              transparent: true,
              opacity: 0.85,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          em.scale.set(0.24, 0.24, 1);
          bz.group.add(em);
          embers.push(em);
        }
        braziers.push({ ...bz, embers, phase: b.tx * 0.7 + b.ty * 1.3, baseIntensity: r.kind === ROOM_KIND.BOSS ? 19 : 14 });
      }

      for (const bn of r.banners) {
        const pos = gridToWorld(bn.tx, bn.ty);
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.6), mats.banner);
        cloth.position.set(pos.x, 4.2, northWallZ + 0.08);
        levelGroup.add(cloth);
      }

      for (const sh of r.moonShafts) {
        const pos = gridToWorld(sh.tx, sh.ty);
        // Soft vertical-gradient volumetric god-ray (zero hard diagonal polygon cut!)
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(sh.radius, 12.2, 24, 1, true),
          new THREE.MeshBasicMaterial({
            map: textures.beamMap,
            color: sh.color,
            transparent: true,
            opacity: r.kind === ROOM_KIND.VAULT ? 0.095 : 0.068,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        cone.position.set(pos.x + 0.9, 5.1, pos.z - 0.8);
        cone.rotation.z = 0.2;
        levelGroup.add(cone);

        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(sh.radius * 0.85, 24),
          new THREE.MeshBasicMaterial({
            color: sh.color,
            transparent: true,
            opacity: 0.14,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(pos.x, 0.03, pos.z);
        levelGroup.add(pool);
      }

      for (const c of r.chests) {
        const pos = gridToWorld(c.tx, c.ty);
        const isVault = r.kind === ROOM_KIND.VAULT;
        const cx = isVault ? (c.tx === r.cx ? pos.x : center.x + (c.tx < r.cx ? -1.8 : 1.8)) : pos.x;
        const cz = isVault ? center.z - (c.tx === r.cx ? 3.2 : 2.1) : pos.z;
        const cm = createChestMesh(mats, c.opened);
        cm.group.position.set(cx, isVault ? 0.72 : 0, cz);
        levelGroup.add(cm.group);
        chestMeshes.set(`${c.tx},${c.ty}`, cm);
      }

      if (r.shrine) {
        const pos = gridToWorld(r.shrine.tx, r.shrine.ty);
        const sm = createShrineMesh(mats, r.shrine.kind === 'vault' ? 0xf5c856 : 0x4df5df);
        sm.group.position.set(pos.x, 0, pos.z);
        levelGroup.add(sm.group);
        shrineMeshes.set(`${r.shrine.tx},${r.shrine.ty}`, sm);
      }
    }
  }

  function spawnBurst(x, y, z, color, count = 16, speed = 4.6) {
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: textures.glowMap,
          color,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(x, y, z);
      const sz = 0.28 + Math.random() * 0.34;
      sp.scale.set(sz, sz, 1);
      const a = Math.random() * Math.PI * 2;
      const lift = 1.6 + Math.random() * 3.6;
      const spd = speed * (0.4 + Math.random() * 0.7);
      dynamicGroup.add(sp);
      particles.push({
        mesh: sp,
        baseSize: sz,
        vx: Math.cos(a) * spd,
        vy: lift,
        vz: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.78,
      });
    }
  }

  function syncEntities(state, time) {
    const p = state.player;
    hero.root.position.set(p.x, p.dashTimer > 0 ? 0.18 : 0, p.z);
    hero.root.rotation.y = p.yaw;
    const walkAmp = p.moving ? Math.sin(time * 12) * 0.42 : 0;
    hero.leftLeg.rotation.x = walkAmp;
    hero.rightLeg.rotation.x = -walkAmp;
    hero.cape.rotation.x = 0.26 + (p.moving ? 0.24 : 0.08) + Math.sin(time * 5.2) * 0.08;
    hero.shieldPivot.position.x = p.blocking ? -0.34 : -0.56;
    hero.shieldPivot.rotation.y = p.blocking ? 0.08 : Math.PI * 0.44;
    if (p.attackTimer > 0) {
      const k = 1 - p.attackTimer / 0.28;
      hero.weaponPivot.rotation.y = -1.3 + k * 2.6;
      slashMat.opacity = Math.sin(k * Math.PI) * 0.86;
      slashArc.position.set(p.x + Math.sin(p.yaw) * 1.45, 1.08, p.z + Math.cos(p.yaw) * 1.45);
      slashArc.rotation.z = -p.yaw + Math.PI * 0.5;
    } else {
      hero.weaponPivot.rotation.y = -0.35 + Math.sin(time * 2.4) * 0.05;
      slashMat.opacity = 0;
    }

    if (p.novaTimer > 0) {
      const prog = 1 - p.novaTimer / 0.55;
      const sc = 1.6 + prog * 3.4;
      novaRing.position.set(p.novaX, 0.22, p.novaZ);
      novaRing.scale.set(sc, sc, 1);
      novaRing.rotation.z = time * 2.2;
      novaMat.opacity = (1 - prog) * 0.96;
    } else {
      novaMat.opacity = 0;
    }

    const liveIds = new Set();
    for (const e of state.enemies) {
      if (e.dead) continue;
      liveIds.add(e.id);
      let em = enemyMeshes.get(e.id);
      if (!em) {
        em = createEnemyMesh(e.type, mats);
        dynamicGroup.add(em.root);
        enemyMeshes.set(e.id, em);
      }
      const bob = e.type === 'wraith' ? 0.32 + Math.sin(time * 4 + e.id) * 0.14 : 0;
      em.root.position.set(e.x, bob, e.z);
      em.root.rotation.y = e.yaw;
      em.root.scale.setScalar(e.hitFlash > 0 ? 1.08 : 1.0);
      if (e.windupTimer > 0) {
        em.teleRing.material.opacity = 0.65 + 0.3 * Math.sin(time * 22);
        em.teleRing.rotation.z = time * 1.5;
      } else {
        em.teleRing.material.opacity = 0;
      }
    }
    for (const [id, em] of enemyMeshes.entries()) {
      if (!liveIds.has(id)) {
        dynamicGroup.remove(em.root);
        enemyMeshes.delete(id);
      }
    }

    const lootIds = new Set();
    for (const l of state.loot) {
      if (l.collected) continue;
      lootIds.add(l.id);
      let lm = lootMeshes.get(l.id);
      if (!lm) {
        lm = createLootMesh(l.kind, mats);
        dynamicGroup.add(lm);
        lootMeshes.set(l.id, lm);
      }
      lm.position.set(l.x, Math.sin(time * 3.4 + l.id) * 0.08, l.z);
      lm.rotation.y = time * 1.4 + l.id;
    }
    for (const [id, lm] of lootMeshes.entries()) {
      if (!lootIds.has(id)) {
        dynamicGroup.remove(lm);
        lootMeshes.delete(id);
      }
    }

    for (const r of state.dungeon.rooms) {
      for (const c of r.chests) {
        const cm = chestMeshes.get(`${c.tx},${c.ty}`);
        if (!cm) continue;
        cm.lidPivot.rotation.x += ((c.opened ? -1.42 : 0) - cm.lidPivot.rotation.x) * 0.2;
        cm.glow.material.opacity = c.opened ? 0.68 + Math.sin(time * 3) * 0.08 : 0;
        cm.coinPile.visible = c.opened;
      }
      if (r.shrine) {
        const sm = shrineMeshes.get(`${r.shrine.tx},${r.shrine.ty}`);
        if (sm) {
          sm.disc.rotation.z = time * 0.35;
          sm.crystal.rotation.y = time * 1.1;
          sm.crystal.position.y = 1.84 + Math.sin(time * 2.5) * 0.14;
          sm.ring.rotation.y = -time * 1.5;
          sm.ring.rotation.x = Math.sin(time * 1.2) * 0.38;
          sm.light.intensity = r.shrine.used ? 10 : 22 + Math.sin(time * 4) * 3;
        }
      }
    }
    for (const gm of gateMeshes) {
      const g = state.dungeon.gateTiles.find((x) => x.tx === gm.tx && x.ty === gm.ty);
      if (g) gm.mesh.position.y += ((g.open ? 4.4 : 0) - gm.mesh.position.y) * 0.14;
    }
    const spikeOut = Math.sin(time * 2.2) > 0.35;
    for (const sp of spikeMeshes) {
      sp.blades.position.y += ((spikeOut ? 0.25 : -0.45) - sp.blades.position.y) * 0.25;
    }
    state.spikesActive = spikeOut;

    for (const bz of braziers) {
      const f = 1 + Math.sin(time * 11 + bz.phase) * 0.14 + Math.cos(time * 17 + bz.phase) * 0.08;
      bz.flame.scale.set(1.12, 1.12 * f, 1.12);
      bz.light.intensity = bz.baseIntensity * (0.9 + f * 0.12);
      if (bz.embers) {
        bz.embers.forEach((em, idx) => {
          const cyc = (time * 0.75 + bz.phase + idx * 0.25) % 1;
          em.position.set(
            Math.sin(cyc * 9 + idx * 2.1 + bz.phase) * (0.18 + cyc * 0.34),
            1.85 + cyc * 2.4,
            Math.cos(cyc * 7 + idx * 1.7) * (0.16 + cyc * 0.28)
          );
          em.material.opacity = (1 - cyc) * 0.9;
        });
      }
    }
    for (let i = 0; i < sconceFlames.length; i++) {
      sconceFlames[i].scale.y = 0.52 * (0.9 + Math.sin(time * 13 + i) * 0.2);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= 0.016;
      pt.vy -= 9.4 * 0.016;
      pt.mesh.position.x += pt.vx * 0.016;
      pt.mesh.position.y += pt.vy * 0.016;
      pt.mesh.position.z += pt.vz * 0.016;
      const ratio = Math.max(0.01, pt.life / pt.maxLife);
      pt.mesh.scale.setScalar(pt.baseSize * ratio);
      pt.mesh.material.opacity = ratio * 0.92;
      if (pt.life <= 0) {
        dynamicGroup.remove(pt.mesh);
        particles.splice(i, 1);
      }
    }

    dustPoints.rotation.y = time * 0.01;
  }

  function projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: v.z < 1,
    };
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  return {
    renderer,
    scene,
    camera,
    buildLevel,
    syncEntities,
    spawnBurst,
    projectToScreen,
    resize,
    setCamera(pos, target) {
      camera.position.set(pos.x, pos.y, pos.z);
      camera.lookAt(target.x, target.y, target.z);
    },
    render() {
      renderer.render(scene, camera);
    },
  };
}
