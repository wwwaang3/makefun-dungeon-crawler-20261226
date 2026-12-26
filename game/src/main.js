// Main entry loop for Vespercrypt: initializes scene, input, dungeon floors, and shot director.
import { createAudio } from './audio.js';
import { createInitialState, stepSimulation } from './combat.js';
import { DEFAULT_SEED } from './config.js';
import { generateDungeon } from './dungeon.js';
import { createHud } from './hud.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { createWorld3D } from './world3d.js';

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed'));
const baseSeed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : DEFAULT_SEED;

const canvas = document.getElementById('scene-canvas');
const audio = createAudio();
const world3d = createWorld3D(canvas);
const hud = createHud();
const input = createInput(canvas, audio);

let state = null;
let shotFrozen = false;
let lastTs = 0;

function loadFloor(floor, carryPlayer = null) {
  const dungeon = generateDungeon(baseSeed, floor);
  world3d.buildLevel(dungeon);
  state = createInitialState(dungeon, baseSeed);
  if (carryPlayer) {
    Object.assign(state.player, {
      hp: Math.min(carryPlayer.maxHp, carryPlayer.hp + 25),
      mp: carryPlayer.maxMp,
      gold: carryPlayer.gold,
      keys: carryPlayer.keys,
      relics: carryPlayer.relics,
      potions: carryPlayer.potions,
      weaponTier: carryPlayer.weaponTier,
      armorTier: carryPlayer.armorTier,
      score: carryPlayer.score + 300,
    });
    state.mode = 'playing';
  }
}

function descendFloor() {
  if (state.dungeon.floor >= 5) {
    state.mode = 'victory';
    return;
  }
  loadFloor(state.dungeon.floor + 1, state.player);
}

loadFloor(shotParam === 'boss' ? 3 : 1);

if (shotParam) {
  shotFrozen = stageShot(shotParam, state, world3d);
  // Warm two frames so shadows, particles, and projected damage pops settle cleanly.
  world3d.syncEntities(state, state.time);
  world3d.render();
  hud.update(state, world3d);
  window.__VESPER_READY__ = true;
}

document.getElementById('play-btn').addEventListener('click', () => {
  audio.unlock();
  state.mode = 'playing';
  state.hidePlayButton = false;
});

document.getElementById('restart-btn').addEventListener('click', () => {
  audio.unlock();
  loadFloor(1);
  state.mode = 'playing';
});

window.addEventListener('resize', () => {
  world3d.resize();
  if (shotFrozen) {
    world3d.render();
    hud.update(state, world3d);
  }
});

function tick(ts) {
  if (lastTs === 0) lastTs = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) * 0.001));
  lastTs = ts;

  if (!shotFrozen) {
    stepSimulation(state, dt, input, world3d, audio, descendFloor);
    const p = state.player;
    const shakeX = state.shake > 0 ? Math.sin(state.time * 47) * state.shake * 0.35 : 0;
    const shakeY = state.shake > 0 ? Math.cos(state.time * 53) * state.shake * 0.25 : 0;
    if (state.mode === 'title') {
      const orbit = Math.sin(state.time * 0.35) * 1.8;
      world3d.setCamera(
        { x: p.x + orbit, y: 7.4, z: p.z + 9.2 },
        { x: p.x, y: 1.8, z: p.z - 6.0 }
      );
    } else {
      world3d.setCamera(
        { x: p.x + 2.2 + shakeX, y: 9.2 + shakeY, z: p.z + 10.6 },
        { x: p.x, y: 1.2, z: p.z - 0.8 }
      );
    }
    world3d.syncEntities(state, state.time);
    world3d.render();
    hud.update(state, world3d);
    window.__VESPER_READY__ = true;
  }
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
