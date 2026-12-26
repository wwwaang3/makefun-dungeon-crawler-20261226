// Procedural multi-room gothic dungeon generator with guaranteed connectivity and landmarks.
import { GRID_H, GRID_W, ROOM_KIND, TILE, TILE_SIZE } from './config.js';
import { createRng } from './rng.js';

export function gridToWorld(tx, ty) {
  return {
    x: (tx - GRID_W * 0.5 + 0.5) * TILE_SIZE,
    z: (ty - GRID_H * 0.5 + 0.5) * TILE_SIZE,
  };
}

export function worldToGrid(wx, wz) {
  return {
    tx: Math.floor(wx / TILE_SIZE + GRID_W * 0.5),
    ty: Math.floor(wz / TILE_SIZE + GRID_H * 0.5),
  };
}

function carveRect(tiles, x, y, w, h, value = TILE.FLOOR) {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      if (i > 0 && j > 0 && i < GRID_W - 1 && j < GRID_H - 1) {
        tiles[j * GRID_W + i] = value;
      }
    }
  }
}

function carveCorridor(tiles, ax, ay, bx, by, width = 3) {
  const half = Math.floor(width / 2);
  let x = ax;
  let y = ay;
  while (x !== bx) {
    for (let o = -half; o <= half; o++) {
      const ty = y + o;
      if (x > 1 && ty > 1 && x < GRID_W - 2 && ty < GRID_H - 2 && tiles[ty * GRID_W + x] === TILE.VOID) {
        tiles[ty * GRID_W + x] = TILE.FLOOR;
      }
    }
    x += x < bx ? 1 : -1;
  }
  while (y !== by) {
    for (let o = -half; o <= half; o++) {
      const tx = x + o;
      if (tx > 1 && y > 1 && tx < GRID_W - 2 && y < GRID_H - 2 && tiles[y * GRID_W + tx] === TILE.VOID) {
        tiles[y * GRID_W + tx] = TILE.FLOOR;
      }
    }
    y += y < by ? 1 : -1;
  }
}

function makeRoom(id, kind, x, y, w, h) {
  return {
    id,
    kind,
    x,
    y,
    w,
    h,
    cx: Math.floor(x + w / 2),
    cy: Math.floor(y + h / 2),
    pillars: [],
    braziers: [],
    chests: [],
    shrine: null,
    moonShafts: [],
    banners: [],
  };
}

export function generateDungeon(seed, floor = 1) {
  const rng = createRng(seed + floor * 7919);
  const tiles = new Uint8Array(GRID_W * GRID_H);
  const explored = new Uint8Array(GRID_W * GRID_H);

  // Hand-curated spatial topology with seeded offsets so sightlines are ALWAYS architectural.
  const jx = (span) => rng.int(-span, span);
  const rooms = [
    makeRoom(0, ROOM_KIND.ENTRANCE, 4, 21 + jx(1), 10, 11),      // Grand Sunken Nave (South-West)
    makeRoom(1, ROOM_KIND.HALL, 17, 17 + jx(1), 12, 12),         // Brazier War Hall (Central)
    makeRoom(2, ROOM_KIND.VAULT, 18, 4, 10, 9),                  // Reliquary Vault (North)
    makeRoom(3, ROOM_KIND.SHRINE, 4, 5 + jx(1), 9, 9),           // Sanctum of Echoes (North-West)
    makeRoom(4, ROOM_KIND.BOSS, 32, 12 + jx(1), 11, 13),         // Bell-Warden Sanctum (East)
  ];

  for (const r of rooms) {
    const floorVal = r.kind === ROOM_KIND.VAULT ? TILE.VAULT_FLOOR : TILE.FLOOR;
    carveRect(tiles, r.x, r.y, r.w, r.h, floorVal);
  }

  // Wide vaulted corridors connecting all rooms logically.
  const links = [
    [rooms[0], rooms[1]], // Entrance -> War Hall
    [rooms[0], rooms[3]], // Entrance -> Shrine
    [rooms[3], rooms[2]], // Shrine -> Vault
    [rooms[1], rooms[2]], // War Hall -> Vault (locked gate)
    [rooms[1], rooms[4]], // War Hall -> Boss Sanctum
  ];
  for (const [a, b] of links) {
    carveCorridor(tiles, a.cx, a.cy, b.cx, b.cy, 3);
  }

  // Place doorway markers and one locked iron portcullis protecting the vault shortcut.
  const gateTiles = [];
  const vault = rooms[2];
  for (let i = vault.cx - 1; i <= vault.cx + 1; i++) {
    const gy = vault.y + vault.h;
    if (tiles[gy * GRID_W + i] === TILE.FLOOR) {
      tiles[gy * GRID_W + i] = TILE.GATE_LOCKED;
      gateTiles.push({ tx: i, ty: gy, open: false });
    }
  }

  // Build crisp ashlar perimeter walls around every carved tile.
  for (let ty = 1; ty < GRID_H - 1; ty++) {
    for (let tx = 1; tx < GRID_W - 1; tx++) {
      if (tiles[ty * GRID_W + tx] !== TILE.VOID) continue;
      let touchesFloor = false;
      for (let dy = -1; dy <= 1 && !touchesFloor; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const v = tiles[(ty + dy) * GRID_W + (tx + dx)];
          if (v === TILE.FLOOR || v === TILE.VAULT_FLOOR || v === TILE.GATE_LOCKED) {
            touchesFloor = true;
            break;
          }
        }
      }
      if (touchesFloor) tiles[ty * GRID_W + tx] = TILE.WALL;
    }
  }

  // Populate architectural landmarks: fluted pillars, oil braziers, moon shafts, chests, shrine, traps.
  for (const r of rooms) {
    if (r.kind === ROOM_KIND.ENTRANCE) {
      // Twin colonnade flanking the nave sightline toward the north-east archway.
      for (const py of [r.y + 2, r.y + 5, r.y + 8]) {
        r.pillars.push({ tx: r.x + 2, ty: py }, { tx: r.x + r.w - 3, ty: py });
      }
      r.braziers.push(
        { tx: r.x + 3, ty: r.y + 2 },
        { tx: r.x + r.w - 4, ty: r.y + 2 },
        { tx: r.x + 3, ty: r.y + r.h - 3 },
        { tx: r.x + r.w - 4, ty: r.y + r.h - 3 }
      );
      r.moonShafts.push({ tx: r.cx, ty: r.cy - 1, radius: 3.1, color: 0x8ac4ff });
      r.banners.push(
        { tx: r.x + 1, ty: r.y + 1, side: 'n' },
        { tx: r.x + r.w - 2, ty: r.y + 1, side: 'n' }
      );
    } else if (r.kind === ROOM_KIND.HALL) {
      for (const px of [r.x + 2, r.x + r.w - 3]) {
        for (const py of [r.y + 2, r.y + r.h - 3]) {
          r.pillars.push({ tx: px, ty: py });
        }
      }
      r.braziers.push(
        { tx: r.x + 3, ty: r.y + 3 },
        { tx: r.x + r.w - 4, ty: r.y + 3 },
        { tx: r.x + 3, ty: r.y + r.h - 4 },
        { tx: r.x + r.w - 4, ty: r.y + r.h - 4 },
        { tx: r.cx, ty: r.cy }
      );
      r.moonShafts.push({ tx: r.cx, ty: r.cy + 1, radius: 2.8, color: 0x7cb6ff });
      r.chests.push({ tx: r.x + 1, ty: r.y + r.h - 2, opened: false, loot: 'gold' });
      // Spike traps off-center so they reward careful dodging.
      for (const [sx, sy] of [[r.cx - 2, r.cy], [r.cx + 2, r.cy], [r.cx, r.cy + 2]]) {
        tiles[sy * GRID_W + sx] = TILE.SPIKE;
      }
    } else if (r.kind === ROOM_KIND.VAULT) {
      r.pillars.push(
        { tx: r.x + 1, ty: r.y + 3 },
        { tx: r.x + r.w - 2, ty: r.y + 3 },
        { tx: r.x + 1, ty: r.y + r.h - 2 },
        { tx: r.x + r.w - 2, ty: r.y + r.h - 2 }
      );
      r.braziers.push(
        { tx: r.x + 2, ty: r.y + 2 },
        { tx: r.x + r.w - 3, ty: r.y + 2 },
        { tx: r.x + 2, ty: r.y + r.h - 2 },
        { tx: r.x + r.w - 3, ty: r.y + r.h - 2 }
      );
      r.chests.push(
        { tx: r.cx - 1, ty: r.y + 1, opened: false, loot: 'relic' },
        { tx: r.cx + 1, ty: r.y + 1, opened: false, loot: 'gold' },
        { tx: r.cx, ty: r.y + 2, opened: false, loot: 'weapon' }
      );
      r.shrine = { tx: r.cx, ty: r.cy + 1, used: false, kind: 'vault' };
      tiles[(r.cy + 1) * GRID_W + r.cx] = TILE.SHRINE_PAD;
      r.moonShafts.push({ tx: r.cx, ty: r.cy, radius: 3.4, color: 0x62f2df });
    } else if (r.kind === ROOM_KIND.SHRINE) {
      r.pillars.push(
        { tx: r.x + 2, ty: r.y + 2 },
        { tx: r.x + r.w - 3, ty: r.y + 2 }
      );
      r.braziers.push(
        { tx: r.x + 2, ty: r.y + r.h - 3 },
        { tx: r.x + r.w - 3, ty: r.y + r.h - 3 }
      );
      r.shrine = { tx: r.cx, ty: r.cy, used: false, kind: 'heal' };
      tiles[r.cy * GRID_W + r.cx] = TILE.SHRINE_PAD;
      r.moonShafts.push({ tx: r.cx, ty: r.cy, radius: 2.9, color: 0x52f2d6 });
    } else if (r.kind === ROOM_KIND.BOSS) {
      for (const py of [r.y + 2, r.y + 6, r.y + 10]) {
        r.pillars.push({ tx: r.x + 2, ty: py }, { tx: r.x + r.w - 3, ty: py });
      }
      r.braziers.push(
        { tx: r.x + 3, ty: r.y + 2 },
        { tx: r.x + r.w - 4, ty: r.y + 2 },
        { tx: r.x + 3, ty: r.y + r.h - 3 },
        { tx: r.x + r.w - 4, ty: r.y + r.h - 3 },
        { tx: r.x + 3, ty: r.cy },
        { tx: r.x + r.w - 4, ty: r.cy }
      );
      r.moonShafts.push({ tx: r.cx, ty: r.cy, radius: 4.1, color: 0x99ccff });
      tiles[(r.y + 2) * GRID_W + r.cx] = TILE.STAIRS;
    }
  }

  const spawnTile = { tx: rooms[0].cx, ty: rooms[0].cy + 2 };
  const stairsTile = { tx: rooms[4].cx, ty: rooms[4].y + 2 };

  return {
    floor,
    seed,
    tiles,
    explored,
    rooms,
    gateTiles,
    spawn: gridToWorld(spawnTile.tx, spawnTile.ty),
    stairs: gridToWorld(stairsTile.tx, stairsTile.ty),
    stairsTile,
  };
}

export function isWalkable(dungeon, wx, wz, radius = 0.45) {
  const checks = [
    [wx - radius, wz - radius],
    [wx + radius, wz - radius],
    [wx - radius, wz + radius],
    [wx + radius, wz + radius],
  ];
  for (const [cx, cz] of checks) {
    const { tx, ty } = worldToGrid(cx, cz);
    if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return false;
    const t = dungeon.tiles[ty * GRID_W + tx];
    if (t === TILE.VOID || t === TILE.WALL || t === TILE.GATE_LOCKED) return false;
  }
  return true;
}

export function revealAround(dungeon, wx, wz, radiusTiles = 6) {
  const { tx, ty } = worldToGrid(wx, wz);
  const r2 = radiusTiles * radiusTiles;
  for (let dy = -radiusTiles; dy <= radiusTiles; dy++) {
    for (let dx = -radiusTiles; dx <= radiusTiles; dx++) {
      if (dx * dx + dy * dy > r2) continue;
      const nx = tx + dx;
      const ny = ty + dy;
      if (nx >= 0 && ny >= 0 && nx < GRID_W && ny < GRID_H) {
        dungeon.explored[ny * GRID_W + nx] = 1;
      }
    }
  }
}

export function findRoomAt(dungeon, wx, wz) {
  const { tx, ty } = worldToGrid(wx, wz);
  for (const r of dungeon.rooms) {
    if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) return r;
  }
  return null;
}
