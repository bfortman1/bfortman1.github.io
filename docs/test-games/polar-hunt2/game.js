'use strict';
/* Arctic Bear Hunt: game logic. Runs in node and in the browser. */
(function (root) {
  var W = 480, H = 640, FLOE_Y = 570;
  var COLS = 8, ROWS = 5, CELL_W = 46, CELL_H = 40;
  var PREY_W = 32, PREY_H = 26;
  var BEAR_W = 48, BEAR_H = 32, BEAR_SPEED = 270;
  var SHOT_W = 8, SHOT_H = 10, SHOT_SPEED = 430, SHOT_COOLDOWN = 0.38, MAX_SHOTS = 3;
  var BUBBLE_W = 8, BUBBLE_H = 12;
  var MAX_ENERGY = 3;
  // Top rows hold the hardest, most valuable prey.
  var ROW_TYPES = ['penguin', 'seal', 'seal', 'fish', 'fish'];
  var POINTS = { fish: 10, seal: 20, penguin: 30 };

  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function spawnWave(state) {
    var prey = [];
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        prey.push({ row: r, col: c, type: ROW_TYPES[r], alive: true });
      }
    }
    state.prey = prey;
    state.formation = { x: 40, y: 70 + Math.min(state.wave - 1, 4) * 12, dir: 1 };
    state.bubbles = [];
    state.shots = [];
    state.bubbleTimer = 1.2;
  }

  function createGame(seed) {
    var state = {
      width: W, height: H, floeY: FLOE_Y,
      rng: makeRng(seed === undefined ? 1 : seed),
      time: 0, wave: 1, score: 0, energy: MAX_ENERGY, maxEnergy: MAX_ENERGY,
      over: false, overReason: null, invulnerable: 0,
      bear: { x: (W - BEAR_W) / 2, y: FLOE_Y - BEAR_H, w: BEAR_W, h: BEAR_H, cooldown: 0, facing: 1 },
      prey: [], shots: [], bubbles: [], formation: null, bubbleTimer: 0
    };
    spawnWave(state);
    return state;
  }

  function preyPos(state, p) {
    return { x: state.formation.x + p.col * CELL_W, y: state.formation.y + p.row * CELL_H, w: PREY_W, h: PREY_H };
  }

  function aliveCount(state) {
    var n = 0;
    for (var i = 0; i < state.prey.length; i++) if (state.prey[i].alive) n++;
    return n;
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function formationSpeed(state) {
    var total = ROWS * COLS;
    var lost = total - aliveCount(state);
    return 30 + (state.wave - 1) * 12 + lost * 2.6;
  }

  function moveFormation(state, dt) {
    var f = state.formation, minX = Infinity, maxX = -Infinity;
    for (var i = 0; i < state.prey.length; i++) {
      var p = state.prey[i];
      if (!p.alive) continue;
      var rel = p.col * CELL_W;
      if (rel < minX) minX = rel;
      if (rel + PREY_W > maxX) maxX = rel + PREY_W;
    }
    if (minX === Infinity) return;
    f.x += f.dir * formationSpeed(state) * dt;
    var left = f.x + minX, right = f.x + maxX;
    if (right > W - 8) { f.x -= right - (W - 8); f.dir = -1; f.y += 16; }
    else if (left < 8) { f.x += 8 - left; f.dir = 1; f.y += 16; }
  }

  function bottomPreyByColumn(state) {
    var bottom = {};
    for (var i = 0; i < state.prey.length; i++) {
      var p = state.prey[i];
      if (!p.alive) continue;
      if (!bottom[p.col] || p.row > bottom[p.col].row) bottom[p.col] = p;
    }
    var list = [];
    for (var k in bottom) list.push(bottom[k]);
    return list;
  }

  /* Advance the game by dt seconds. input: {left, right, fire}. Returns event names. */
  function step(state, dt, input) {
    var events = [];
    if (state.over) return events;
    input = input || {};
    state.time += dt;
    if (state.invulnerable > 0) state.invulnerable = Math.max(0, state.invulnerable - dt);

    // Bear.
    var b = state.bear, dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dx) b.facing = dx;
    b.x = Math.max(0, Math.min(W - b.w, b.x + dx * BEAR_SPEED * dt));
    if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt);
    if (input.fire && b.cooldown === 0 && state.shots.length < MAX_SHOTS) {
      state.shots.push({ x: b.x + b.w / 2 - SHOT_W / 2, y: b.y - SHOT_H, w: SHOT_W, h: SHOT_H });
      b.cooldown = SHOT_COOLDOWN;
      events.push('fire');
    }

    // Snowballs.
    for (var s = state.shots.length - 1; s >= 0; s--) {
      var shot = state.shots[s];
      shot.y -= SHOT_SPEED * dt;
      if (shot.y + shot.h < 0) { state.shots.splice(s, 1); continue; }
      for (var i = 0; i < state.prey.length; i++) {
        var p = state.prey[i];
        if (!p.alive || !overlap(shot, preyPos(state, p))) continue;
        p.alive = false;
        state.score += POINTS[p.type];
        state.shots.splice(s, 1);
        events.push('catch:' + p.type);
        break;
      }
    }

    // Prey.
    moveFormation(state, dt);
    state.bubbleTimer -= dt;
    if (state.bubbleTimer <= 0) {
      var shooters = bottomPreyByColumn(state);
      if (shooters.length) {
        var who = shooters[Math.floor(state.rng() * shooters.length)], pos = preyPos(state, who);
        state.bubbles.push({ x: pos.x + pos.w / 2 - BUBBLE_W / 2, y: pos.y + pos.h, w: BUBBLE_W, h: BUBBLE_H, vy: 170 + state.wave * 14 });
        events.push('splash');
      }
      state.bubbleTimer = Math.max(0.35, 1.3 - state.wave * 0.1) * (0.6 + state.rng() * 0.8);
    }
    for (var j = state.bubbles.length - 1; j >= 0; j--) {
      var bu = state.bubbles[j];
      bu.y += bu.vy * dt;
      if (bu.y > H) { state.bubbles.splice(j, 1); continue; }
      if (overlap(bu, b)) {
        state.bubbles.splice(j, 1);
        if (state.invulnerable === 0) {
          state.energy -= 1;
          state.invulnerable = 1.2;
          events.push('bearHit');
          if (state.energy <= 0) { state.over = true; state.overReason = 'starved'; events.push('gameOver'); return events; }
        }
      }
    }

    // Prey reach the ice floe.
    for (var k = 0; k < state.prey.length; k++) {
      var q = state.prey[k];
      if (q.alive) {
        var qp = preyPos(state, q);
        if (qp.y + qp.h >= FLOE_Y) {
          state.over = true; state.overReason = 'floe'; events.push('gameOver');
          return events;
        }
      }
    }

    // Wave clear.
    if (aliveCount(state) === 0) {
      state.wave += 1;
      state.energy = Math.min(state.maxEnergy, state.energy + 1);
      spawnWave(state);
      events.push('waveClear');
    }
    return events;
  }

  /* ---------- Procedural art: every shape is drawn in code. ---------- */
  function hsl(h, s, l, a) {
    return 'hsla(' + Math.round(h) + ',' + Math.round(s) + '%,' + Math.round(l) + '%,' + (a === undefined ? 1 : a) + ')';
  }

  /* Each prey animal gets its own look, derived from its grid cell. */
  function preyStyle(row, col, type) {
    var rng = makeRng(row * 131 + col * 17 + type.length * 7 + 5);
    var style = { scale: 0.9 + rng() * 0.2, phase: rng() * 6.28, spots: 2 + Math.floor(rng() * 4) };
    if (type === 'fish') {
      style.hue = rng() < 0.5 ? 12 + rng() * 30 : 190 + rng() * 40;
      style.sat = 65 + rng() * 25;
    } else if (type === 'seal') {
      style.hue = 200 + rng() * 40; style.sat = 8 + rng() * 14;
    } else {
      style.hue = 25 + rng() * 15; style.sat = 85;
      style.belly = 90 + rng() * 8;
    }
    return style;
  }

  var scene = null;
  function buildScene() {
    var rng = makeRng(2024), i, stars = [], peaks = [], cracks = [], flakes = [];
    for (i = 0; i < 70; i++) stars.push({ x: rng() * W, y: rng() * 330, r: 0.4 + rng() * 1.3, tw: rng() * 6.28 });
    var x = -20, y;
    while (x < W + 40) {
      var wdt = 50 + rng() * 80;
      y = 430 + rng() * 60;
      peaks.push({ x: x, w: wdt, top: y - 40 - rng() * 70 });
      x += wdt * 0.7;
    }
    for (i = 0; i < 9; i++) {
      var cx = 30 + rng() * (W - 60), cy = FLOE_Y + 14 + rng() * (H - FLOE_Y - 28);
      cracks.push({ x: cx, y: cy, dx1: (rng() - 0.5) * 50, dy1: (rng() - 0.3) * 12, dx2: (rng() - 0.5) * 50, dy2: (rng() - 0.3) * 12 });
    }
    for (i = 0; i < 60; i++) flakes.push({ x: rng() * W, y: rng() * H, v: 18 + rng() * 40, r: 0.8 + rng() * 1.8, sw: rng() * 6.28 });
    return { stars: stars, peaks: peaks, cracks: cracks, flakes: flakes };
  }

  function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }

  function drawBackground(ctx, t) {
    if (!scene) scene = buildScene();
    var i, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#050b1f'); g.addColorStop(0.55, '#0e2a55'); g.addColorStop(1, '#1d5f8f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (i = 0; i < scene.stars.length; i++) {
      var s = scene.stars[i];
      ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 1.5 + s.tw)).toFixed(2) + ')';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    // Aurora ribbons.
    for (var band = 0; band < 3; band++) {
      var hue = [150, 190, 280][band];
      for (var x = 0; x < W; x += 12) {
        var wave = Math.sin(x * 0.016 + t * (0.5 + band * 0.2) + band * 2) * 30;
        var top = 70 + band * 34 + wave, len = 80 + 26 * Math.sin(x * 0.03 + t * 0.7 + band);
        var ag = ctx.createLinearGradient(0, top, 0, top + len);
        ag.addColorStop(0, hsl(hue, 90, 60, 0)); ag.addColorStop(0.4, hsl(hue, 90, 62, 0.22)); ag.addColorStop(1, hsl(hue, 90, 60, 0));
        ctx.fillStyle = ag; ctx.fillRect(x, top, 12, len);
      }
    }
    // Distant ice mountains.
    for (i = 0; i < scene.peaks.length; i++) {
      var p = scene.peaks[i];
      ctx.fillStyle = '#16345f';
      ctx.beginPath(); ctx.moveTo(p.x, FLOE_Y - 70); ctx.lineTo(p.x + p.w / 2, p.top); ctx.lineTo(p.x + p.w, FLOE_Y - 70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d6efff';
      ctx.beginPath(); ctx.moveTo(p.x + p.w / 2, p.top); ctx.lineTo(p.x + p.w * 0.38, p.top + 26); ctx.lineTo(p.x + p.w * 0.5, p.top + 20); ctx.lineTo(p.x + p.w * 0.62, p.top + 28); ctx.closePath(); ctx.fill();
    }
    // Open water, then the ice floe.
    var wg = ctx.createLinearGradient(0, FLOE_Y - 80, 0, FLOE_Y);
    wg.addColorStop(0, '#0f3a6b'); wg.addColorStop(1, '#0a2a52');
    ctx.fillStyle = wg; ctx.fillRect(0, FLOE_Y - 70, W, 70);
    ctx.fillStyle = 'rgba(160,220,255,0.18)';
    for (i = 0; i < 12; i++) ctx.fillRect(((i * 97 + t * 14) % (W + 60)) - 30, FLOE_Y - 60 + (i % 4) * 14, 36, 2);
    var ig = ctx.createLinearGradient(0, FLOE_Y, 0, H);
    ig.addColorStop(0, '#f4fbff'); ig.addColorStop(1, '#9fd0ee');
    ctx.fillStyle = ig;
    ctx.beginPath(); ctx.moveTo(0, FLOE_Y + 6);
    for (i = 0; i <= 12; i++) ctx.lineTo((W / 12) * i, FLOE_Y + (i % 2 ? -2 : 6));
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,150,200,0.55)'; ctx.lineWidth = 1.2;
    for (i = 0; i < scene.cracks.length; i++) {
      var c = scene.cracks[i];
      ctx.beginPath(); ctx.moveTo(c.x + c.dx1, c.y + c.dy1); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x + c.dx2, c.y + c.dy2); ctx.stroke();
    }
  }

  function drawSnow(ctx, t) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (var i = 0; i < scene.flakes.length; i++) {
      var f = scene.flakes[i];
      var y = (f.y + t * f.v) % H, x = f.x + Math.sin(t + f.sw) * 10;
      ctx.beginPath(); ctx.arc(x, y, f.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawFish(ctx, w, h, st, t) {
    var wag = Math.sin(t * 8 + st.phase) * 3;
    ctx.fillStyle = hsl(st.hue, st.sat, 52);
    ellipse(ctx, 0, 0, w * 0.34, h * 0.36); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.28, 0); ctx.lineTo(w * 0.5, -h * 0.32 + wag); ctx.lineTo(w * 0.5, h * 0.32 + wag); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hsl(st.hue, st.sat, 38);
    ctx.beginPath(); ctx.moveTo(-w * 0.05, -h * 0.3); ctx.lineTo(w * 0.1, -h * 0.5); ctx.lineTo(w * 0.15, -h * 0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hsl(st.hue, st.sat, 70, 0.8);
    for (var i = 0; i < st.spots; i++) { ctx.beginPath(); ctx.arc(-w * 0.1 + i * 5, h * 0.08 * ((i % 2) ? 1 : -1), 1.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w * 0.2, -h * 0.07, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10182e'; ctx.beginPath(); ctx.arc(-w * 0.21, -h * 0.07, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  function drawSeal(ctx, w, h, st, t) {
    ctx.fillStyle = hsl(st.hue, st.sat, 58);
    ellipse(ctx, 0, h * 0.08, w * 0.46, h * 0.34); ctx.fill();
    ctx.beginPath(); ctx.arc(-w * 0.34, -h * 0.12, h * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hsl(st.hue, st.sat, 40);
    for (var i = 0; i < st.spots; i++) { ellipse(ctx, -w * 0.1 + i * 6, h * 0.0 + (i % 2) * 6, 2.4, 1.8); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.1); ctx.lineTo(w * 0.52, h * 0.3 + Math.sin(t * 5 + st.phase) * 2); ctx.lineTo(w * 0.34, h * 0.32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#10182e';
    ctx.beginPath(); ctx.arc(-w * 0.4, -h * 0.17, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-w * 0.5, -h * 0.07, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8;
    for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.04 + i * 2); ctx.lineTo(-w * 0.62, -h * 0.06 + i * 4); ctx.stroke(); }
  }

  function drawPenguin(ctx, w, h, st, t) {
    var sway = Math.sin(t * 4 + st.phase) * 0.08;
    ctx.rotate(sway);
    ctx.fillStyle = '#16213a';
    ellipse(ctx, 0, 0, w * 0.3, h * 0.46); ctx.fill();
    ctx.fillStyle = hsl(200, 25, st.belly);
    ellipse(ctx, 0, h * 0.08, w * 0.19, h * 0.32); ctx.fill();
    ctx.fillStyle = hsl(st.hue, st.sat, 55);
    ctx.beginPath(); ctx.moveTo(-3, -h * 0.2); ctx.lineTo(w * 0.2, -h * 0.14); ctx.lineTo(-3, -h * 0.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -h * 0.26, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10182e'; ctx.beginPath(); ctx.arc(-4.4, -h * 0.26, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16213a';
    ctx.beginPath(); ctx.moveTo(-w * 0.28, -h * 0.05); ctx.lineTo(-w * 0.46, h * 0.18); ctx.lineTo(-w * 0.26, h * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hsl(st.hue, st.sat, 55);
    ctx.fillRect(-w * 0.2, h * 0.4, 8, 3); ctx.fillRect(w * 0.04, h * 0.4, 8, 3);
  }

  function drawPrey(ctx, state, p, t) {
    var pos = preyPos(state, p), st = preyStyle(p.row, p.col, p.type);
    ctx.save();
    ctx.translate(pos.x + pos.w / 2, pos.y + pos.h / 2 + Math.sin(t * 3 + st.phase) * 2.5);
    ctx.scale(st.scale, st.scale);
    if (p.type === 'fish') drawFish(ctx, pos.w, pos.h, st, t);
    else if (p.type === 'seal') drawSeal(ctx, pos.w, pos.h, st, t);
    else drawPenguin(ctx, pos.w, pos.h, st, t);
    ctx.restore();
  }

  function drawBear(ctx, state, t) {
    var b = state.bear, walk = Math.sin(t * 14) * 2;
    if (state.invulnerable > 0 && Math.floor(t * 14) % 2 === 0) return;
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(b.facing, 1);
    ctx.fillStyle = 'rgba(40,80,120,0.35)'; ellipse(ctx, 0, b.h * 0.5, b.w * 0.5, 4); ctx.fill();
    ctx.fillStyle = '#f7fbff';
    ellipse(ctx, -2, 2, b.w * 0.42, b.h * 0.34); ctx.fill();              // body
    ctx.fillRect(-b.w * 0.3, b.h * 0.15, 9, b.h * 0.34 + walk * 0.3);      // back leg
    ctx.fillRect(b.w * 0.05, b.h * 0.15, 9, b.h * 0.34 - walk * 0.3);      // front leg
    ctx.beginPath(); ctx.arc(b.w * 0.28, -b.h * 0.12, b.h * 0.28, 0, Math.PI * 2); ctx.fill(); // head
    ctx.beginPath(); ctx.arc(b.w * 0.2, -b.h * 0.4, 4, 0, Math.PI * 2); ctx.fill();               // ear
    ctx.beginPath(); ctx.arc(b.w * 0.36, -b.h * 0.4, 4, 0, Math.PI * 2); ctx.fill();              // ear
    ctx.fillStyle = '#dcecf7'; ellipse(ctx, b.w * 0.42, -b.h * 0.06, 7, 5); ctx.fill();           // snout
    ctx.fillStyle = '#10182e';
    ctx.beginPath(); ctx.arc(b.w * 0.47, -b.h * 0.1, 2.2, 0, Math.PI * 2); ctx.fill();            // nose
    ctx.beginPath(); ctx.arc(b.w * 0.3, -b.h * 0.2, 1.6, 0, Math.PI * 2); ctx.fill();             // eye
    ctx.strokeStyle = '#b9d6ea'; ctx.lineWidth = 1;
    ellipse(ctx, -2, 2, b.w * 0.42, b.h * 0.34); ctx.stroke();
    ctx.restore();
  }

  function render(ctx, state, t) {
    drawBackground(ctx, t);
    var i;
    for (i = 0; i < state.prey.length; i++) if (state.prey[i].alive) drawPrey(ctx, state, state.prey[i], t);
    for (i = 0; i < state.bubbles.length; i++) {
      var bu = state.bubbles[i];
      ctx.fillStyle = 'rgba(150,225,255,0.85)';
      ctx.beginPath(); ctx.moveTo(bu.x + bu.w / 2, bu.y); ctx.quadraticCurveTo(bu.x + bu.w + 2, bu.y + bu.h * 0.7, bu.x + bu.w / 2, bu.y + bu.h);
      ctx.quadraticCurveTo(bu.x - 2, bu.y + bu.h * 0.7, bu.x + bu.w / 2, bu.y); ctx.fill();
    }
    for (i = 0; i < state.shots.length; i++) {
      var sh = state.shots[i];
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sh.x + sh.w / 2, sh.y + sh.h / 2, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#bfe4ff'; ctx.beginPath(); ctx.arc(sh.x + sh.w / 2 + 1.5, sh.y + sh.h / 2 + 1.5, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    drawBear(ctx, state, t);
    drawSnow(ctx, t);
  }

  /* ---------- Procedural sound: Web Audio synthesis, no audio files. ---------- */
  var NOTE = { C4: 261.63, E4: 329.63, G4: 392, A4: 440, C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5 };

  /* Describe a sound as a list of tones and noise bursts. Pure data, so it is testable. */
  function soundSpec(name) {
    switch (name) {
      case 'fire':
        return [{ kind: 'noise', filter: 'bandpass', f: 1800, f2: 400, dur: 0.16, gain: 0.18 },
                { kind: 'tone', wave: 'sine', f: 520, f2: 180, dur: 0.12, gain: 0.12 }];
      case 'catch:fish':
        return [{ kind: 'tone', wave: 'triangle', f: NOTE.E5, f2: NOTE.G5, dur: 0.1, gain: 0.2 },
                { kind: 'tone', wave: 'triangle', f: NOTE.G5, f2: NOTE.C6, dur: 0.12, gain: 0.2, delay: 0.08 }];
      case 'catch:seal':
        return [{ kind: 'tone', wave: 'square', f: NOTE.A4, f2: NOTE.A4, dur: 0.09, gain: 0.12 },
                { kind: 'tone', wave: 'square', f: NOTE.E5, f2: NOTE.E5, dur: 0.09, gain: 0.12, delay: 0.09 },
                { kind: 'tone', wave: 'triangle', f: NOTE.A4 / 2, f2: NOTE.A4 / 2.4, dur: 0.22, gain: 0.2, delay: 0.02 }];
      case 'catch:penguin':
        return [{ kind: 'tone', wave: 'triangle', f: NOTE.C5, f2: NOTE.C5, dur: 0.08, gain: 0.2 },
                { kind: 'tone', wave: 'triangle', f: NOTE.E5, f2: NOTE.E5, dur: 0.08, gain: 0.2, delay: 0.07 },
                { kind: 'tone', wave: 'triangle', f: NOTE.G5, f2: NOTE.G5, dur: 0.08, gain: 0.2, delay: 0.14 },
                { kind: 'tone', wave: 'triangle', f: NOTE.C6, f2: NOTE.C6, dur: 0.18, gain: 0.2, delay: 0.21 }];
      case 'splash':
        return [{ kind: 'tone', wave: 'sine', f: 300, f2: 90, dur: 0.12, gain: 0.07 }];
      case 'bearHit':
        return [{ kind: 'tone', wave: 'sawtooth', f: 110, f2: 55, dur: 0.4, gain: 0.22, vibrato: 18 },
                { kind: 'noise', filter: 'lowpass', f: 500, f2: 200, dur: 0.35, gain: 0.2 }];
      case 'waveClear':
        return [{ kind: 'tone', wave: 'triangle', f: NOTE.C4, f2: NOTE.C4, dur: 0.14, gain: 0.22 },
                { kind: 'tone', wave: 'triangle', f: NOTE.E4, f2: NOTE.E4, dur: 0.14, gain: 0.22, delay: 0.14 },
                { kind: 'tone', wave: 'triangle', f: NOTE.G4, f2: NOTE.G4, dur: 0.14, gain: 0.22, delay: 0.28 },
                { kind: 'tone', wave: 'triangle', f: NOTE.C5, f2: NOTE.C5, dur: 0.4, gain: 0.24, delay: 0.42 }];
      case 'gameOver':
        return [{ kind: 'tone', wave: 'sawtooth', f: 330, f2: 300, dur: 0.3, gain: 0.16 },
                { kind: 'tone', wave: 'sawtooth', f: 262, f2: 230, dur: 0.3, gain: 0.16, delay: 0.3 },
                { kind: 'tone', wave: 'sawtooth', f: 196, f2: 90, dur: 0.8, gain: 0.18, delay: 0.6 }];
      default:
        return [];
    }
  }

  /* Build an audio player. AC is an AudioContext class; without one the player is silent. */
  function createAudio(AC) {
    var ctx = null, master = null, noiseBuf = null, wind = null, muted = false, api = {};
    function ensure() {
      if (ctx || !AC) return !!ctx;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.setValueAtTime(muted ? 0 : 0.7, ctx.currentTime);
      master.connect(ctx.destination);
      var len = Math.floor(ctx.sampleRate * 1.5), data, rng = makeRng(99);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = rng() * 2 - 1;
      return true;
    }
    function startWind() {
      if (wind || !ctx) return;
      var src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
      src.buffer = noiseBuf; src.loop = true;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, ctx.currentTime);
      g.gain.setValueAtTime(0.05, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.13, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.03, ctx.currentTime);
      lfo.connect(lfoGain); lfoGain.connect(g.gain);
      src.connect(lp); lp.connect(g); g.connect(master);
      src.start(); lfo.start();
      wind = src;
    }
    function playPart(part, t0) {
      var t = t0 + (part.delay || 0), end = t + part.dur, g = ctx.createGain(), src;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(part.gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      if (part.kind === 'noise') {
        var flt = ctx.createBiquadFilter();
        src = ctx.createBufferSource(); src.buffer = noiseBuf;
        flt.type = part.filter;
        flt.frequency.setValueAtTime(part.f, t);
        flt.frequency.exponentialRampToValueAtTime(part.f2, end);
        src.connect(flt); flt.connect(g);
      } else {
        src = ctx.createOscillator(); src.type = part.wave;
        src.frequency.setValueAtTime(part.f, t);
        src.frequency.exponentialRampToValueAtTime(part.f2, end);
        src.connect(g);
        if (part.vibrato) {
          var lfo = ctx.createOscillator(), lg = ctx.createGain();
          lfo.frequency.setValueAtTime(part.vibrato, t); lg.gain.setValueAtTime(6, t);
          lfo.connect(lg); lg.connect(src.frequency); lfo.start(t); lfo.stop(end + 0.02);
        }
      }
      g.connect(master);
      src.start(t); src.stop(end + 0.02);
    }
    api.resume = function () {
      if (!ensure()) return;
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      startWind();
    };
    api.play = function (name) {
      if (muted || !ensure()) return 0;
      var spec = soundSpec(name), t0 = ctx.currentTime;
      for (var i = 0; i < spec.length; i++) playPart(spec[i], t0);
      return spec.length;
    };
    api.setMuted = function (m) {
      muted = !!m;
      if (master) master.gain.setValueAtTime(muted ? 0 : 0.7, ctx.currentTime);
    };
    api.isMuted = function () { return muted; };
    return api;
  }

  var api = {
    W: W, H: H, FLOE_Y: FLOE_Y, COLS: COLS, ROWS: ROWS, CELL_W: CELL_W, CELL_H: CELL_H,
    PREY_W: PREY_W, PREY_H: PREY_H, POINTS: POINTS, MAX_ENERGY: MAX_ENERGY,
    createGame: createGame, step: step, preyPos: preyPos, aliveCount: aliveCount, makeRng: makeRng, render: render, preyStyle: preyStyle,
    soundSpec: soundSpec, createAudio: createAudio
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArcticGame = api;

  /* ---------- Browser wiring: input, game loop, HUD, and panels. ---------- */
  function boot() {
    var canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
    var overlay = document.getElementById('overlay'), title = document.getElementById('overlay-title');
    var text = document.getElementById('overlay-text'), button = document.getElementById('start-btn');
    var scoreEl = document.getElementById('score'), waveEl = document.getElementById('wave'), energyEl = document.getElementById('energy');
    var audio = createAudio(window.AudioContext || window.webkitAudioContext);
    var keys = {}, pointer = { down: false, x: 0 };
    var state = createGame(1), running = false, last = null, clock = 0, i;
    var pips = [];

    for (i = 0; i < MAX_ENERGY; i++) {
      var pip = document.createElement('span');
      pip.className = 'pip';
      energyEl.appendChild(pip);
      pips.push(pip);
    }

    function updateHud() {
      scoreEl.textContent = state.score;
      waveEl.textContent = state.wave;
      for (var n = 0; n < pips.length; n++) pips[n].className = n < state.energy ? 'pip' : 'pip empty';
    }

    function showPanel(heading, body, label) {
      title.textContent = heading; text.textContent = body; button.textContent = label;
      overlay.classList.remove('hidden');
      button.focus();
    }

    function start() {
      state = createGame(Date.now() & 0xffffff);
      running = true; last = null;
      overlay.classList.add('hidden');
      audio.resume();
      updateHud();
    }

    function readInput() {
      var left = !!(keys.ArrowLeft || keys.a), right = !!(keys.ArrowRight || keys.d), fire = !!keys[' '];
      if (pointer.down) {
        var centre = (state.bear.x + state.bear.w / 2), dx = pointer.x - centre;
        if (dx < -8) left = true; else if (dx > 8) right = true;
        fire = true;
      }
      return { left: left, right: right, fire: fire };
    }

    function frame(now) {
      var dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now; clock += dt;
      if (running) {
        var events = step(state, dt, readInput());
        for (var n = 0; n < events.length; n++) {
          audio.play(events[n]);
          if (events[n] === 'gameOver') {
            running = false;
            showPanel(state.overReason === 'floe' ? 'The prey got away' : 'The bear went hungry',
              (state.overReason === 'floe' ? 'The herd reached the ice floe. ' : 'The bear ran out of energy. ') +
              'Food collected: ' + state.score + '. Reached hunt ' + state.wave + '.', 'Hunt again');
          }
        }
        updateHud();
      }
      render(ctx, state, clock);
      requestAnimationFrame(frame);
    }

    function pointerX(e) {
      var rect = canvas.getBoundingClientRect();
      return (e.clientX - rect.left) * (W / rect.width);
    }

    window.addEventListener('keydown', function (e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'm') { audio.setMuted(!audio.isMuted()); return; }
      if (k === ' ' || k === 'ArrowLeft' || k === 'ArrowRight') {
        if (running || e.target === document.body) e.preventDefault();
      }
      keys[k] = true;
    });
    window.addEventListener('keyup', function (e) {
      keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
    });
    window.addEventListener('blur', function () { keys = {}; pointer.down = false; });
    canvas.addEventListener('pointerdown', function (e) { pointer.down = true; pointer.x = pointerX(e); audio.resume(); });
    canvas.addEventListener('pointermove', function (e) { pointer.x = pointerX(e); });
    window.addEventListener('pointerup', function () { pointer.down = false; });
    button.addEventListener('click', start);

    updateHud();
    requestAnimationFrame(frame);

    // Read-only handle for debugging and smoke checks.
    api.ui = { state: function () { return state; }, running: function () { return running; }, audio: audio };
  }

  if (typeof document !== 'undefined') boot();
})(typeof window !== 'undefined' ? window : this);
