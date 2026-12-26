// Deterministic showcase director mapping ?shot=entrance|combat|vault|boss into live game states.
import { ROOM_KIND } from './config.js';
import { addLoot, pushFloat } from './combat.js';
import { gridToWorld, revealAround } from './dungeon.js';

export function stageShot(shotName, state, world3d) {
  const dungeon = state.dungeon;
  const p = state.player;
  const revealRoom = (room) => {
    for (let ty = room.y - 1; ty <= room.y + room.h + 1; ty++) {
      for (let tx = room.x - 1; tx <= room.x + room.w + 1; tx++) {
        revealAround(dungeon, gridToWorld(tx, ty).x, gridToWorld(tx, ty).z, 2);
      }
    }
  };

  if (shotName === 'entrance') {
    const r = dungeon.rooms.find((x) => x.kind === ROOM_KIND.ENTRANCE);
    const hall = dungeon.rooms.find((x) => x.kind === ROOM_KIND.HALL);
    revealRoom(r);
    revealRoom(hall);
    // Position hero squarely in the foreground above the bottom dock, leading the eye down the nave!
    const camAnchor = gridToWorld(r.cx, r.y + r.h - 2);
    const heroW = gridToWorld(r.cx, r.y + r.h - 5);
    const sightW = gridToWorld(r.cx, r.y + 1);
    p.x = heroW.x - 1.1;
    p.z = heroW.z + 1.0;
    p.yaw = Math.PI - 0.14;
    p.gold = 65;
    p.keys = 1;
    p.relics = 1;
    p.potions = 3;
    p.score = 420;
    state.roomLabel = ROOM_KIND.ENTRANCE;
    state.mode = 'title';
    state.hidePlayButton = true;
    state.showBossBar = false;
    state.time = 1.6;
    const goldDrop = state.loot.find((l) => l.kind === 'gold' && Math.hypot(l.x - heroW.x, l.z - heroW.z) < 8);
    if (goldDrop) {
      goldDrop.x = heroW.x + 1.9;
      goldDrop.z = heroW.z - 0.6;
    }
    world3d.setCamera(
      { x: camAnchor.x + 1.1, y: 6.2, z: camAnchor.z + 2.8 },
      { x: sightW.x, y: 1.4, z: sightW.z + 2.4 }
    );
    return true;
  }

  if (shotName === 'combat') {
    const r0 = dungeon.rooms.find((x) => x.kind === ROOM_KIND.ENTRANCE);
    const r = dungeon.rooms.find((x) => x.kind === ROOM_KIND.HALL);
    revealRoom(r0);
    revealRoom(r);
    const center = gridToWorld(r.cx, r.cy);
    p.x = center.x - 1.4;
    p.z = center.z + 2.6;
    p.yaw = Math.PI - 0.38;
    p.hp = 114;
    p.mp = 76;
    p.sp = 64;
    p.gold = 148;
    p.keys = 1;
    p.relics = 1;
    p.potions = 2;
    p.score = 890;
    p.attackTimer = 0.14;
    state.roomLabel = ROOM_KIND.HALL;
    state.mode = 'playing';
    state.showBossBar = false;
    state.time = 2.8;

    const hallEnemies = state.enemies.filter((e) => !e.boss).slice(0, 3);
    // Keep the staggered Skeleton Knight well clear of the central brazier flame!
    const slots = [
      [center.x - 1.5, center.z + 1.2, true],
      [center.x + 2.4, center.z - 0.8, false],
      [center.x - 3.4, center.z - 1.4, true],
    ];
    p.x = center.x - 3.0;
    p.z = center.z + 3.2;
    p.yaw = Math.PI - 0.62;
    hallEnemies.forEach((e, idx) => {
      const s = slots[idx];
      e.x = s[0];
      e.z = s[1];
      e.dead = false;
      e.yaw = Math.atan2(p.x - e.x, p.z - e.z);
      e.windupTimer = s[2] ? e.windupMax * 0.45 : 0;
      e.hitFlash = idx === 0 ? 0.12 : 0;
      if (idx === 0) e.hp = Math.round(e.maxHp * 0.38);
    });
    addLoot(state, 'gold', center.x + 1.4, center.z + 2.4, 30);
    addLoot(state, 'potion', center.x - 0.3, center.z + 3.1, 1);
    pushFloat(state, '-54 CRIT!', center.x - 1.5, 2.75, center.z + 1.2, 'crit', 0.9);
    pushFloat(state, '-32', center.x + 2.4, 2.6, center.z - 0.8, 'hit', 0.85);
    world3d.spawnBurst(center.x - 1.3, 1.4, center.z + 1.4, 0xffc852, 22, 4.4);
    world3d.spawnBurst(center.x - 1.8, 1.35, center.z + 1.6, 0x62f7e8, 14, 3.6);
    world3d.setCamera(
      { x: center.x + 3.8, y: 6.4, z: center.z + 8.0 },
      { x: center.x - 0.2, y: 1.5, z: center.z - 0.8 }
    );
    return true;
  }

  if (shotName === 'vault') {
    for (const rm of dungeon.rooms.slice(0, 4)) revealRoom(rm);
    const r = dungeon.rooms.find((x) => x.kind === ROOM_KIND.VAULT);
    const center = gridToWorld(r.cx, r.cy);
    // Clean hero framing on left edge of runner, facing both open gilded chests & glowing crystal shrine!
    p.x = center.x - 3.0;
    p.z = center.z + 2.0;
    p.yaw = Math.PI - 0.72;
    p.hp = 132;
    p.mp = 92;
    p.gold = 340;
    p.keys = 1;
    p.relics = 2;
    p.potions = 3;
    p.weaponTier = 2;
    p.armorTier = 2;
    p.score = 1640;
    state.roomLabel = ROOM_KIND.VAULT;
    state.mode = 'playing';
    state.showBossBar = false;
    state.time = 3.2;

    r.chests.forEach((c, idx) => {
      c.opened = idx < 2;
    });
    for (const e of state.enemies) {
      if (Math.hypot(e.x - center.x, e.z - center.z) < 8) e.dead = true;
    }
    pushFloat(state, '+RELIC SANCTIFIED', center.x, 3.45, center.z + 1.5, 'spell', 0.95);
    pushFloat(state, '+120 GOLD', center.x - 2.0, 2.25, center.z - 5.2, 'loot', 0.95);
    world3d.spawnBurst(center.x, 1.8, center.z + 1.4, 0x5ff7e4, 18, 3.6);
    world3d.spawnBurst(center.x - 2.0, 1.3, center.z - 5.2, 0xffd65c, 16, 3.2);
    world3d.setCamera(
      { x: center.x + 1.4, y: 6.2, z: center.z + 8.6 },
      { x: center.x - 0.4, y: 1.5, z: center.z - 2.2 }
    );
    return true;
  }

  if (shotName === 'boss') {
    for (const rm of dungeon.rooms) revealRoom(rm);
    const r = dungeon.rooms.find((x) => x.kind === ROOM_KIND.BOSS);
    const center = gridToWorld(r.cx, r.cy);
    p.x = center.x - 1.5;
    p.z = center.z + 4.4;
    p.yaw = Math.PI - 0.22;
    p.hp = 96;
    p.mp = 58;
    p.sp = 44;
    p.gold = 520;
    p.keys = 2;
    p.relics = 3;
    p.potions = 2;
    p.weaponTier = 3;
    p.armorTier = 3;
    p.score = 2860;
    p.novaTimer = 0.26;
    p.novaX = p.x;
    p.novaZ = p.z;
    state.roomLabel = ROOM_KIND.BOSS;
    state.mode = 'playing';
    state.showBossBar = true;
    state.time = 4.1;

    const boss = state.enemies.find((e) => e.boss);
    if (boss) {
      boss.x = center.x + 0.3;
      boss.z = center.z - 0.8;
      boss.yaw = Math.atan2(p.x - boss.x, p.z - boss.z);
      boss.hp = Math.round(boss.maxHp * 0.68);
      boss.windupTimer = boss.windupMax * 0.55;
      pushFloat(state, '-68 NOVA!', boss.x + 1.8, 3.85, boss.z, 'spell', 0.95);
    }
    const adds = state.enemies.filter((e) => !e.boss && Math.hypot(e.x - center.x, e.z - center.z) < 12);
    adds.forEach((a, i) => {
      a.x = center.x + (i === 0 ? -4.3 : 4.5);
      a.z = center.z + 0.6;
      a.yaw = Math.atan2(p.x - a.x, p.z - a.z);
      a.windupTimer = a.windupMax * 0.35;
    });
    addLoot(state, 'gold', center.x + 2.8, center.z + 3.4, 45);
    addLoot(state, 'potion', center.x - 3.6, center.z + 2.6, 1);
    world3d.spawnBurst(p.x, 1.0, p.z, 0x4df5df, 22, 4.8);
    world3d.spawnBurst(center.x + 0.3, 2.3, center.z - 0.8, 0xff7034, 22, 5.2);
    world3d.setCamera(
      { x: center.x + 2.6, y: 6.8, z: center.z + 10.6 },
      { x: center.x, y: 1.75, z: center.z - 0.8 }
    );
    return true;
  }

  return false;
}
