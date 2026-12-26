// Simulation & combat rules: enemy AI, melee combo, shockwave, loot pickups, shrines, gates, stairs.
import { ENEMY_TYPES, GRID_W, PLAYER_CFG, ROOM_KIND, scaleForFloor, TILE } from './config.js';
import { findRoomAt, gridToWorld, isWalkable, revealAround, worldToGrid } from './dungeon.js';
import { createRng } from './rng.js';

let nextId = 1;

export function createInitialState(dungeon, seed = 42) {
  const rng = createRng(seed + dungeon.floor * 313);
  const state = {
    seed,
    time: 0,
    hitStop: 0,
    shake: 0,
    mode: 'title', // title | playing | victory | defeat
    roomLabel: 'Nave Entrance',
    dungeon,
    spikesActive: false,
    prompt: '',
    floats: [],
    player: {
      x: dungeon.spawn.x,
      z: dungeon.spawn.z,
      yaw: Math.PI,
      hp: PLAYER_CFG.maxHp,
      maxHp: PLAYER_CFG.maxHp,
      mp: PLAYER_CFG.maxMp,
      maxMp: PLAYER_CFG.maxMp,
      sp: PLAYER_CFG.maxSp,
      maxSp: PLAYER_CFG.maxSp,
      gold: 0,
      keys: 0,
      relics: 0,
      potions: 2,
      weaponTier: 1,
      armorTier: 1,
      score: 0,
      combo: 0,
      moving: false,
      blocking: false,
      attackTimer: 0,
      attackCooldown: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDx: 0,
      dashDz: -1,
      novaTimer: 0,
      novaCooldown: 0,
      novaX: 0,
      novaZ: 0,
      hitInvuln: 0,
    },
    enemies: [],
    loot: [],
  };

  populateFloor(state, rng);
  revealAround(dungeon, state.player.x, state.player.z, 7);
  return state;
}

function addEnemy(state, type, tx, ty) {
  const def = ENEMY_TYPES[type];
  const scale = scaleForFloor(state.dungeon.floor);
  const pos = gridToWorld(tx, ty);
  state.enemies.push({
    id: nextId++,
    type,
    name: def.name,
    x: pos.x,
    z: pos.z,
    yaw: 0,
    radius: def.radius,
    hp: Math.round(def.hp * scale),
    maxHp: Math.round(def.hp * scale),
    speed: def.speed,
    damage: Math.round(def.damage * (1 + (state.dungeon.floor - 1) * 0.16)),
    reach: def.reach,
    windupMax: def.windup,
    windupTimer: 0,
    cooldown: rngCooldown(def.cooldown),
    score: def.score,
    hitFlash: 0,
    dead: false,
    boss: type === 'warden',
  });
}

function rngCooldown(base) {
  return base * 0.45;
}

export function addLoot(state, kind, x, z, value = 1) {
  state.loot.push({
    id: nextId++,
    kind,
    x,
    z,
    value,
    collected: false,
  });
}

function populateFloor(state, rng) {
  for (const r of state.dungeon.rooms) {
    if (r.kind === ROOM_KIND.ENTRANCE) {
      // Sightline vanguard enemies + gleaming introductory loot so Room 1 feels alive immediately!
      addEnemy(state, 'skeleton', r.cx - 2, r.y + 3);
      addEnemy(state, 'skeleton', r.cx + 2, r.y + 3);
      addEnemy(state, 'wraith', r.cx, r.y + 2);
      const p1 = gridToWorld(r.cx - 1, r.cy + 1);
      const p2 = gridToWorld(r.cx + 1, r.cy);
      const p3 = gridToWorld(r.cx, r.cy - 1);
      addLoot(state, 'gold', p1.x, p1.z, 18);
      addLoot(state, 'potion', p2.x, p2.z, 1);
      addLoot(state, 'relic', p3.x, p3.z, 1);
    } else if (r.kind === ROOM_KIND.HALL) {
      addEnemy(state, 'skeleton', r.cx - 3, r.cy - 2);
      addEnemy(state, 'skeleton', r.cx + 3, r.cy - 1);
      addEnemy(state, 'wraith', r.cx, r.cy - 3);
      addEnemy(state, 'acolyte', r.cx + 2, r.cy + 2);
      const kPos = gridToWorld(r.cx - 2, r.cy + 3);
      addLoot(state, 'key', kPos.x, kPos.z, 1);
      const gPos = gridToWorld(r.cx, r.cy + 1);
      addLoot(state, 'gold', gPos.x, gPos.z, 25);
    } else if (r.kind === ROOM_KIND.VAULT) {
      addEnemy(state, 'wraith', r.cx - 2, r.cy - 1);
      const lp = [
        ['gold', r.cx - 1, r.cy + 2, 40],
        ['gold', r.cx + 1, r.cy + 2, 35],
        ['potion', r.cx - 2, r.cy + 1, 1],
        ['relic', r.cx + 2, r.cy + 1, 1],
        ['key', r.cx, r.cy - 1, 1],
      ];
      for (const [k, lx, ly, v] of lp) {
        const w = gridToWorld(lx, ly);
        addLoot(state, k, w.x, w.z, v);
      }
    } else if (r.kind === ROOM_KIND.SHRINE) {
      addEnemy(state, 'acolyte', r.cx, r.y + 2);
      const gp = gridToWorld(r.cx + rng.int(-1, 1), r.cy + 2);
      addLoot(state, 'potion', gp.x, gp.z, 1);
    } else if (r.kind === ROOM_KIND.BOSS) {
      addEnemy(state, 'warden', r.cx, r.cy);
      addEnemy(state, 'wraith', r.cx - 3, r.cy + 2);
      addEnemy(state, 'acolyte', r.cx + 3, r.cy + 2);
    }
  }
}

export function pushFloat(state, text, wx, wy, wz, kind = 'hit', life = 1.0) {
  state.floats.push({ id: nextId++, text, x: wx, y: wy, z: wz, kind, life, maxLife: life });
}

export function tryAttack(state, world3d, audio) {
  const p = state.player;
  if (p.attackCooldown > 0 || state.mode !== 'playing') return;
  p.attackTimer = PLAYER_CFG.attackDuration;
  p.attackCooldown = PLAYER_CFG.attackCooldown;
  p.combo = (p.combo + 1) % 3;
  audio.swing(p.combo);

  const dmgBase = 24 + (p.weaponTier - 1) * 10 + p.relics * 4;
  const fx = Math.sin(p.yaw);
  const fz = Math.cos(p.yaw);
  let hitAny = false;

  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - p.x;
    const dz = e.z - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist > PLAYER_CFG.attackRange + e.radius) continue;
    const dot = (dx * fx + dz * fz) / Math.max(0.001, dist);
    if (dot < Math.cos(PLAYER_CFG.attackArc * 0.55) && dist > 1.35) continue;

    const crit = p.combo === 2;
    const dmg = Math.round(dmgBase * (crit ? 1.48 : 1.0));
    damageEnemy(state, e, dmg, crit ? 'crit' : 'hit', world3d, audio);
    hitAny = true;
  }
  if (hitAny) {
    state.hitStop = 0.045;
    state.shake = Math.max(state.shake, 0.24);
  }
}

export function tryNova(state, world3d, audio) {
  const p = state.player;
  if (p.novaCooldown > 0 || p.mp < PLAYER_CFG.novaCost || state.mode !== 'playing') return;
  p.mp -= PLAYER_CFG.novaCost;
  p.novaCooldown = PLAYER_CFG.novaCooldown;
  p.novaTimer = 0.55;
  p.novaX = p.x;
  p.novaZ = p.z;
  audio.nova();
  world3d.spawnBurst(p.x, 0.9, p.z, 0x4ef5e2, 22, 6.4);
  state.shake = Math.max(state.shake, 0.32);

  for (const e of state.enemies) {
    if (e.dead) continue;
    const dist = Math.hypot(e.x - p.x, e.z - p.z);
    if (dist <= PLAYER_CFG.novaRadius + e.radius) {
      damageEnemy(state, e, 42 + p.relics * 8, 'spell', world3d, audio);
      const inv = 1 / Math.max(0.1, dist);
      const kx = e.x + (e.x - p.x) * inv * 1.4;
      const kz = e.z + (e.z - p.z) * inv * 1.4;
      if (isWalkable(state.dungeon, kx, kz, e.radius)) {
        e.x = kx;
        e.z = kz;
      }
    }
  }
}

export function tryPotion(state, world3d, audio) {
  const p = state.player;
  if (p.potions <= 0 || p.hp >= p.maxHp || state.mode !== 'playing') return;
  p.potions--;
  const healed = Math.min(PLAYER_CFG.potionHeal, p.maxHp - p.hp);
  p.hp += healed;
  audio.heal();
  pushFloat(state, `+${healed} HP`, p.x, 2.5, p.z, 'heal', 1.1);
  world3d.spawnBurst(p.x, 1.3, p.z, 0x72ffa0, 12, 3.2);
}

export function tryDash(state, input) {
  const p = state.player;
  if (p.dashCooldown > 0 || p.sp < PLAYER_CFG.dashCost || state.mode !== 'playing') return;
  const mv = input.getMoveVector();
  const len = Math.hypot(mv.x, mv.z);
  p.dashDx = len > 0.1 ? mv.x / len : Math.sin(p.yaw);
  p.dashDz = len > 0.1 ? mv.z / len : Math.cos(p.yaw);
  p.dashTimer = PLAYER_CFG.dashDuration;
  p.dashCooldown = PLAYER_CFG.dashCooldown;
  p.sp -= PLAYER_CFG.dashCost;
  p.hitInvuln = Math.max(p.hitInvuln, PLAYER_CFG.dashDuration + 0.08);
}

export function damageEnemy(state, e, dmg, kind, world3d, audio) {
  e.hp = Math.max(0, e.hp - dmg);
  e.hitFlash = 0.14;
  pushFloat(state, kind === 'crit' ? `-${dmg} CRIT!` : `-${dmg}`, e.x, e.boss ? 3.9 : 2.3, e.z, kind, 1.0);
  world3d.spawnBurst(e.x, e.boss ? 2.1 : 1.25, e.z, kind === 'spell' ? 0x5ef7e4 : 0xffb848, 12, 5.2);
  audio.hit(kind === 'crit');

  if (e.hp <= 0) {
    e.dead = true;
    state.player.score += e.score;
    const goldVal = ENEMY_TYPES[e.type].goldMin + Math.floor(Math.random() * 14);
    addLoot(state, 'gold', e.x, e.z, goldVal);
    if (e.boss) {
      addLoot(state, 'relic', e.x + 0.8, e.z, 1);
      addLoot(state, 'potion', e.x - 0.8, e.z, 1);
      pushFloat(state, 'WARDEN SLAIN!', e.x, 4.4, e.z, 'crit', 1.8);
    } else if (e.type === 'wraith' || e.type === 'acolyte') {
      addLoot(state, 'potion', e.x + 0.45, e.z, 1);
    }
    world3d.spawnBurst(e.x, 1.3, e.z, e.boss ? 0xff7b36 : 0xffe08a, e.boss ? 34 : 18, 6.0);
  }
}

export function tryInteract(state, world3d, audio, onDescend) {
  const p = state.player;
  // 1. Check nearby chests
  for (const r of state.dungeon.rooms) {
    for (const c of r.chests) {
      if (c.opened) continue;
      const pos = gridToWorld(c.tx, c.ty);
      if (Math.hypot(pos.x - p.x, pos.z - p.z) < 2.6) {
        c.opened = true;
        audio.loot('relic');
        world3d.spawnBurst(pos.x, 1.1, pos.z, 0xffd65c, 22, 4.8);
        if (c.loot === 'weapon') {
          p.weaponTier++;
          pushFloat(state, `BLADE +${p.weaponTier}!`, pos.x, 2.2, pos.z, 'loot', 1.4);
        } else if (c.loot === 'relic') {
          p.relics++;
          p.score += 220;
          addLoot(state, 'relic', pos.x + 0.4, pos.z + 0.9, 1);
        } else {
          p.gold += 55;
          p.score += 110;
          pushFloat(state, '+55 GOLD', pos.x, 2.0, pos.z, 'loot', 1.2);
        }
        return true;
      }
    }
    // 2. Check nearby shrine
    if (r.shrine && !r.shrine.used) {
      const pos = gridToWorld(r.shrine.tx, r.shrine.ty);
      if (Math.hypot(pos.x - p.x, pos.z - p.z) < 3.1) {
        r.shrine.used = true;
        p.hp = p.maxHp;
        p.mp = p.maxMp;
        p.score += 180;
        audio.heal();
        pushFloat(state, 'SANCTUM BLESSING', pos.x, 2.8, pos.z, 'spell', 1.4);
        world3d.spawnBurst(pos.x, 1.6, pos.z, 0x52f7e4, 24, 5.4);
        return true;
      }
    }
  }
  // 3. Unlock iron portcullis with key
  if (p.keys > 0) {
    for (const g of state.dungeon.gateTiles) {
      if (g.open) continue;
      const pos = gridToWorld(g.tx, g.ty);
      if (Math.hypot(pos.x - p.x, pos.z - p.z) < 3.2) {
        p.keys--;
        for (const gt of state.dungeon.gateTiles) {
          gt.open = true;
          state.dungeon.tiles[gt.ty * GRID_W + gt.tx] = TILE.FLOOR;
        }
        audio.gateOpen();
        pushFloat(state, 'PORTCULLIS OPENED', pos.x, 2.5, pos.z, 'loot', 1.3);
        return true;
      }
    }
  }
  // 4. Descend stairs
  if (Math.hypot(state.dungeon.stairs.x - p.x, state.dungeon.stairs.z - p.z) < 2.6) {
    onDescend();
    return true;
  }
  return false;
}

export function stepSimulation(state, dt, input, world3d, audio, onDescend) {
  state.time += dt;
  if (state.hitStop > 0) {
    state.hitStop = Math.max(0, state.hitStop - dt);
    return;
  }
  state.shake = Math.max(0, state.shake - dt * 1.8);

  // Floating combat numbers
  for (let i = state.floats.length - 1; i >= 0; i--) {
    const f = state.floats[i];
    f.life -= dt;
    f.y += dt * 1.35;
    if (f.life <= 0) state.floats.splice(i, 1);
  }

  if (state.mode !== 'playing') return;

  const p = state.player;
  p.mp = Math.min(p.maxMp, p.mp + PLAYER_CFG.mpRegen * dt);
  p.sp = Math.min(p.maxSp, p.sp + PLAYER_CFG.spRegen * dt);
  p.attackTimer = Math.max(0, p.attackTimer - dt);
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.novaTimer = Math.max(0, p.novaTimer - dt);
  p.novaCooldown = Math.max(0, p.novaCooldown - dt);
  p.hitInvuln = Math.max(0, p.hitInvuln - dt);
  p.blocking = input.isBlocking();

  // Movement & dash
  let nx = p.x;
  let nz = p.z;
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    nx += p.dashDx * PLAYER_CFG.dashSpeed * dt;
    nz += p.dashDz * PLAYER_CFG.dashSpeed * dt;
    p.moving = true;
  } else {
    const mv = input.getMoveVector();
    const mag = Math.hypot(mv.x, mv.z);
    if (mag > 0.05) {
      const spd = p.blocking ? PLAYER_CFG.speed * 0.56 : PLAYER_CFG.speed;
      nx += (mv.x / mag) * spd * dt;
      nz += (mv.z / mag) * spd * dt;
      p.yaw = Math.atan2(mv.x, mv.z);
      p.moving = true;
    } else {
      p.moving = false;
    }
  }
  if (isWalkable(state.dungeon, nx, p.z, PLAYER_CFG.radius)) p.x = nx;
  if (isWalkable(state.dungeon, p.x, nz, PLAYER_CFG.radius)) p.z = nz;

  revealAround(state.dungeon, p.x, p.z, 7);
  const curRoom = findRoomAt(state.dungeon, p.x, p.z);
  if (curRoom) state.roomLabel = curRoom.kind;

  // Spike trap hazard check
  if (state.spikesActive && p.hitInvuln <= 0) {
    const { tx, ty } = worldToGrid(p.x, p.z);
    if (state.dungeon.tiles[ty * GRID_W + tx] === TILE.SPIKE) {
      hurtPlayer(state, 12, audio, world3d);
    }
  }

  // Auto loot magnet pickup
  for (const l of state.loot) {
    if (l.collected) continue;
    const dist = Math.hypot(l.x - p.x, l.z - p.z);
    if (dist < 2.2) {
      l.x += (p.x - l.x) * Math.min(1, dt * 8);
      l.z += (p.z - l.z) * Math.min(1, dt * 8);
    }
    if (dist < 1.05) {
      l.collected = true;
      audio.loot(l.kind);
      if (l.kind === 'gold') {
        p.gold += l.value;
        p.score += l.value;
        pushFloat(state, `+${l.value}g`, l.x, 1.8, l.z, 'loot', 0.9);
      } else if (l.kind === 'potion') {
        p.potions++;
        pushFloat(state, '+1 POTION', l.x, 1.9, l.z, 'heal', 1.0);
      } else if (l.kind === 'key') {
        p.keys++;
        pushFloat(state, '+1 KEY', l.x, 2.0, l.z, 'loot', 1.2);
      } else {
        p.relics++;
        p.armorTier++;
        p.score += 250;
        pushFloat(state, '+RELIC', l.x, 2.1, l.z, 'spell', 1.3);
      }
    }
  }

  // Context prompt check
  state.prompt = '';
  for (const r of state.dungeon.rooms) {
    for (const c of r.chests) {
      if (!c.opened) {
        const w = gridToWorld(c.tx, c.ty);
        if (Math.hypot(w.x - p.x, w.z - p.z) < 2.6) state.prompt = '[F] Open Reliquary Chest';
      }
    }
    if (r.shrine && !r.shrine.used) {
      const w = gridToWorld(r.shrine.tx, r.shrine.ty);
      if (Math.hypot(w.x - p.x, w.z - p.z) < 3.1) state.prompt = '[F] Claim Sanctum Blessing';
    }
  }
  for (const g of state.dungeon.gateTiles) {
    if (!g.open) {
      const w = gridToWorld(g.tx, g.ty);
      if (Math.hypot(w.x - p.x, w.z - p.z) < 3.2) {
        state.prompt = p.keys > 0 ? '[F] Unlock Portcullis' : 'Locked · Find a Crypt Key';
      }
    }
  }
  if (Math.hypot(state.dungeon.stairs.x - p.x, state.dungeon.stairs.z - p.z) < 2.6) {
    state.prompt = '[F] Descend Deeper';
  }

  // Enemy AI & telegraphed attacks
  for (const e of state.enemies) {
    if (e.dead) continue;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.cooldown = Math.max(0, e.cooldown - dt);
    const dx = p.x - e.x;
    const dz = p.z - e.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 14.5) continue;

    e.yaw = Math.atan2(dx, dz);
    if (e.windupTimer > 0) {
      e.windupTimer -= dt;
      if (e.windupTimer <= 0) {
        if (dist <= e.reach + PLAYER_CFG.radius + 0.5) {
          hurtPlayer(state, e.damage, audio, world3d);
        }
        e.cooldown = ENEMY_TYPES[e.type].cooldown;
      }
    } else if (dist <= e.reach && e.cooldown <= 0) {
      e.windupTimer = e.windupMax;
    } else if (dist > Math.max(1.6, e.reach * 0.72)) {
      const ex = e.x + (dx / dist) * e.speed * dt;
      const ez = e.z + (dz / dist) * e.speed * dt;
      if (isWalkable(state.dungeon, ex, e.z, e.radius)) e.x = ex;
      if (isWalkable(state.dungeon, e.x, ez, e.radius)) e.z = ez;
    }
  }

  // Action edge triggers
  if (input.consumeAttack()) tryAttack(state, world3d, audio);
  if (input.consumeNova()) tryNova(state, world3d, audio);
  if (input.consumePotion()) tryPotion(state, world3d, audio);
  if (input.consumeDash()) tryDash(state, input);
  if (input.consumeInteract()) tryInteract(state, world3d, audio, onDescend);
}

function hurtPlayer(state, rawDmg, audio, world3d) {
  const p = state.player;
  if (p.hitInvuln > 0) return;
  const mitigation = p.blocking ? 0.32 : Math.max(0.58, 1 - (p.armorTier - 1) * 0.08);
  const dmg = Math.max(2, Math.round(rawDmg * mitigation));
  p.hp = Math.max(0, p.hp - dmg);
  p.hitInvuln = 0.52;
  if (p.blocking) {
    audio.block();
    pushFloat(state, `BLOCK -${dmg}`, p.x, 2.35, p.z, 'spell', 0.85);
  } else {
    audio.hurt();
    pushFloat(state, `-${dmg}`, p.x, 2.35, p.z, 'hurt', 0.9);
    world3d.spawnBurst(p.x, 1.2, p.z, 0xff465a, 10, 4.2);
    state.shake = Math.max(state.shake, 0.28);
  }
  if (p.hp <= 0) state.mode = 'defeat';
}
