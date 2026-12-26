// Core constants, visual palette, scaling tables, and enemy definitions for Vespercrypt.
export const TILE_SIZE = 2.0;
export const WALL_HEIGHT = 7.4;
export const GRID_W = 46;
export const GRID_H = 38;
export const DEFAULT_SEED = 42;

export const TILE = {
  VOID: 0,
  FLOOR: 1,
  WALL: 2,
  DOOR: 3,
  GATE_LOCKED: 4,
  STAIRS: 5,
  SPIKE: 6,
  SHRINE_PAD: 7,
  VAULT_FLOOR: 8,
};

export const ROOM_KIND = {
  ENTRANCE: 'entrance',
  HALL: 'hall',
  VAULT: 'vault',
  SHRINE: 'shrine',
  BOSS: 'boss',
};

export const ROOM_LABELS = {
  entrance: 'Nave Entrance',
  hall: 'Brazier War Hall',
  vault: 'Reliquary Vault',
  shrine: 'Sanctum of Echoes',
  boss: 'Bell-Warden Sanctum',
};

export const PALETTE = {
  fog: 0x151d2e,
  skyFill: 0x7ba4dc,
  groundBounce: 0x3b2c25,
  moonlight: 0x8fc5ff,
  torch: 0xffa640,
  brazier: 0xff8126,
  rune: 0x42f0da,
  gold: 0xf4c55c,
  crimson: 0xd93a54,
  bossFire: 0xff5a2c,
};

export const PLAYER_CFG = {
  radius: 0.52,
  speed: 6.4,
  dashSpeed: 15.5,
  dashDuration: 0.24,
  dashCooldown: 0.85,
  dashCost: 22,
  attackRange: 3.15,
  attackArc: 2.05,
  attackDuration: 0.28,
  attackCooldown: 0.34,
  novaRadius: 6.2,
  novaCost: 28,
  novaCooldown: 3.6,
  maxHp: 140,
  maxMp: 100,
  maxSp: 100,
  mpRegen: 7.5,
  spRegen: 26,
  potionHeal: 56,
};

export const ENEMY_TYPES = {
  skeleton: {
    name: 'Crypt Knight',
    radius: 0.55,
    hp: 68,
    speed: 2.9,
    damage: 14,
    reach: 2.25,
    windup: 0.56,
    cooldown: 1.45,
    score: 120,
    goldMin: 12,
    goldMax: 24,
  },
  wraith: {
    name: 'Bell Wraith',
    radius: 0.5,
    hp: 54,
    speed: 3.3,
    damage: 16,
    reach: 5.8,
    windup: 0.68,
    cooldown: 2.1,
    score: 165,
    goldMin: 16,
    goldMax: 28,
  },
  acolyte: {
    name: 'Ember Acolyte',
    radius: 0.5,
    hp: 60,
    speed: 2.4,
    damage: 20,
    reach: 6.8,
    windup: 0.82,
    cooldown: 2.5,
    score: 185,
    goldMin: 18,
    goldMax: 32,
  },
  warden: {
    name: 'Warden of the Bells',
    radius: 1.15,
    hp: 420,
    speed: 2.6,
    damage: 28,
    reach: 4.1,
    windup: 0.88,
    cooldown: 2.3,
    score: 900,
    goldMin: 95,
    goldMax: 130,
  },
};

export const FLOOR_ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function scaleForFloor(floor) {
  return 1 + (floor - 1) * 0.24;
}
