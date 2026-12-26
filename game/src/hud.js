// DOM HUD updater, crisp explored minimap canvas renderer, and floating combat numbers.
import { FLOOR_ROMAN, GRID_H, GRID_W, ROOM_LABELS, TILE } from './config.js';
import { worldToGrid } from './dungeon.js';

export function createHud() {
  const els = {
    hpFill: document.getElementById('hp-fill'),
    hpText: document.getElementById('hp-text'),
    mpFill: document.getElementById('mp-fill'),
    mpText: document.getElementById('mp-text'),
    spFill: document.getElementById('sp-fill'),
    hudFloor: document.getElementById('hud-floor'),
    hudGold: document.getElementById('hud-gold'),
    hudKeys: document.getElementById('hud-keys'),
    hudScore: document.getElementById('hud-score'),
    invPotions: document.getElementById('inv-potions'),
    invKeys: document.getElementById('inv-keys'),
    invRelics: document.getElementById('inv-relics'),
    invArmor: document.getElementById('inv-armor'),
    weaponTier: document.getElementById('slot-weapon-tier'),
    novaCd: document.getElementById('slot-nova-cd'),
    roomTag: document.getElementById('room-tag'),
    centerBanner: document.getElementById('center-banner'),
    titleCrest: document.getElementById('title-crest'),
    titleFloor: document.getElementById('title-floor'),
    bossHud: document.getElementById('boss-hud'),
    bossName: document.getElementById('boss-name'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    bossHpNum: document.getElementById('boss-hp-num'),
    promptPill: document.getElementById('prompt-pill'),
    floatLayer: document.getElementById('float-layer'),
    actionOverlay: document.getElementById('action-overlay'),
    endModal: document.getElementById('end-modal'),
    endHeading: document.getElementById('end-heading'),
    endSummary: document.getElementById('end-summary'),
    minimap: document.getElementById('minimap-canvas'),
  };
  const mctx = els.minimap.getContext('2d');

  function drawMinimap(state) {
    const w = els.minimap.width;
    const h = els.minimap.height;
    mctx.fillStyle = '#090d16';
    mctx.fillRect(0, 0, w, h);

    const cw = w / GRID_W;
    const ch = h / GRID_H;
    const { tiles, explored } = state.dungeon;

    for (let ty = 0; ty < GRID_H; ty++) {
      for (let tx = 0; tx < GRID_W; tx++) {
        const idx = ty * GRID_W + tx;
        if (!explored[idx]) continue;
        const t = tiles[idx];
        if (t === TILE.VOID) continue;
        if (t === TILE.WALL) mctx.fillStyle = '#475572';
        else if (t === TILE.VAULT_FLOOR) mctx.fillStyle = '#5f5232';
        else if (t === TILE.GATE_LOCKED) mctx.fillStyle = '#e07a3d';
        else if (t === TILE.STAIRS) mctx.fillStyle = '#4df5de';
        else if (t === TILE.SHRINE_PAD) mctx.fillStyle = '#2ea3a0';
        else if (t === TILE.SPIKE) mctx.fillStyle = '#6c3840';
        else mctx.fillStyle = '#222b3d';
        mctx.fillRect(tx * cw, ty * ch, Math.ceil(cw), Math.ceil(ch));
      }
    }

    // Chest markers
    for (const r of state.dungeon.rooms) {
      for (const c of r.chests) {
        if (!explored[c.ty * GRID_W + c.tx]) continue;
        mctx.fillStyle = c.opened ? '#8f7236' : '#ffd25a';
        mctx.fillRect(c.tx * cw - 1, c.ty * ch - 1, cw + 2, ch + 2);
      }
    }

    // Loot markers
    for (const l of state.loot) {
      if (l.collected) continue;
      const g = worldToGrid(l.x, l.z);
      if (g.tx < 0 || g.ty < 0 || g.tx >= GRID_W || g.ty >= GRID_H) continue;
      if (!explored[g.ty * GRID_W + g.tx]) continue;
      mctx.fillStyle = l.kind === 'relic' ? '#58fff0' : l.kind === 'potion' ? '#ff5575' : '#f4cb58';
      mctx.fillRect(g.tx * cw, g.ty * ch, 2.5, 2.5);
    }

    // Enemy markers
    for (const e of state.enemies) {
      if (e.dead) continue;
      const g = worldToGrid(e.x, e.z);
      if (g.tx < 0 || g.ty < 0 || g.tx >= GRID_W || g.ty >= GRID_H) continue;
      if (!explored[g.ty * GRID_W + g.tx]) continue;
      mctx.fillStyle = e.boss ? '#ff6f28' : '#f04a5a';
      const sz = e.boss ? 5.2 : 3.0;
      mctx.beginPath();
      mctx.arc((g.tx + 0.5) * cw, (g.ty + 0.5) * ch, sz * 0.5, 0, Math.PI * 2);
      mctx.fill();
    }

    // Player heading chevron
    const pg = worldToGrid(state.player.x, state.player.z);
    const px = (pg.tx + 0.5) * cw;
    const py = (pg.ty + 0.5) * ch;
    mctx.save();
    mctx.translate(px, py);
    mctx.fillStyle = '#fff5cf';
    mctx.beginPath();
    mctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    mctx.fill();
    mctx.strokeStyle = '#ffbc48';
    mctx.lineWidth = 1.4;
    mctx.beginPath();
    mctx.moveTo(0, 0);
    mctx.lineTo(Math.sin(state.player.yaw) * 6.5, Math.cos(state.player.yaw) * 6.5);
    mctx.stroke();
    mctx.restore();
  }

  function update(state, world3d) {
    const p = state.player;
    els.hpFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    els.hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    els.mpFill.style.width = `${Math.max(0, (p.mp / p.maxMp) * 100)}%`;
    els.mpText.textContent = `${Math.round(p.mp)}`;
    els.spFill.style.width = `${Math.max(0, (p.sp / p.maxSp) * 100)}%`;

    els.hudFloor.textContent = `F${state.dungeon.floor}`;
    els.hudGold.textContent = `${p.gold}`;
    els.hudKeys.textContent = `${p.keys}`;
    els.hudScore.textContent = `${p.score}`;
    els.invPotions.textContent = `${p.potions}`;
    els.invKeys.textContent = `${p.keys}`;
    els.invRelics.textContent = `${p.relics}`;
    els.invArmor.textContent = `+${p.armorTier}`;
    els.weaponTier.textContent = `+${p.weaponTier}`;
    els.roomTag.textContent = ROOM_LABELS[state.roomLabel] ?? 'Sunken Crypt';

    if (p.novaCooldown > 0.05) {
      els.novaCd.classList.remove('hidden');
      els.novaCd.textContent = p.novaCooldown.toFixed(1);
    } else {
      els.novaCd.classList.add('hidden');
    }

    // Center banner: title emblem OR active boss HP bar
    const boss = state.enemies.find((e) => e.boss && !e.dead && state.showBossBar);
    const showTitle = state.mode === 'title' && !boss;
    els.titleCrest.classList.toggle('hidden', !showTitle);
    els.titleFloor.textContent = FLOOR_ROMAN[state.dungeon.floor - 1] ?? `${state.dungeon.floor}`;
    els.bossHud.classList.toggle('hidden', !boss);
    els.centerBanner.classList.toggle('hidden', !showTitle && !boss);
    if (boss) {
      els.bossName.textContent = boss.name.toUpperCase();
      els.bossHpNum.textContent = `${boss.hp} / ${boss.maxHp}`;
      els.bossHpFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    }

    // Action overlay on interactive title (hidden during clean shots if requested)
    els.actionOverlay.classList.toggle('hidden', state.mode !== 'title' || !!state.hidePlayButton);

    // Context prompt pill
    if (state.prompt && state.mode === 'playing') {
      els.promptPill.textContent = state.prompt;
      els.promptPill.classList.remove('hidden');
    } else {
      els.promptPill.classList.add('hidden');
    }

    // End modal
    const ended = state.mode === 'defeat' || state.mode === 'victory';
    els.endModal.classList.toggle('hidden', !ended);
    if (ended) {
      els.endHeading.textContent = state.mode === 'victory' ? 'ASCENDED' : 'FALLEN';
      els.endSummary.textContent = `Floor ${state.dungeon.floor} · ${p.gold} Gold · ${p.relics} Relics · Score ${p.score}`;
    }

    // Floating projected combat text
    const frag = document.createDocumentFragment();
    for (const f of state.floats) {
      const pt = world3d.projectToScreen(f.x, f.y, f.z);
      if (!pt.visible) continue;
      const node = document.createElement('div');
      node.className = `dmg-pop dmg-${f.kind}`;
      node.textContent = f.text;
      node.style.left = `${pt.x.toFixed(1)}px`;
      node.style.top = `${pt.y.toFixed(1)}px`;
      node.style.opacity = `${Math.min(1, (f.life / f.maxLife) * 1.6).toFixed(2)}`;
      frag.appendChild(node);
    }
    els.floatLayer.replaceChildren(frag);

    drawMinimap(state);
  }

  return { update };
}
