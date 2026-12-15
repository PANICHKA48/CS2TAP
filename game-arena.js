// ============================================================================
// CS2TAP ARENA: Вертикальный движок Clash Royale на Retina Canvas (2026)
// ============================================================================

// Слот-система текстур (положи картинку в img/game/ — игра подхватит её сама)
const ArenaAssets = {
  images: {},
  skins: {
    bg: 'img/game/arena-bg.webp',         // фон карты (Mirage / Dust 2)
    river: 'img/game/river.webp',         // центральный ров / река
    bridge: 'img/game/bridge.webp',       // мост
    tower_my: 'img/game/tower-my.webp',   // твоя малая вышка (Плент A/B)
    tower_en: 'img/game/tower-en.webp',   // вражеская малая вышка
    base_my: 'img/game/base-my.webp',     // твоя главная база
    base_en: 'img/game/base-en.webp',     // вражеская главная база
    flash: 'img/game/flash.webp',         // иконка/эффект флешки
    molotov: 'img/game/molotov.webp',     // иконка/эффект молотова
    he: 'img/game/he.webp',               // иконка/эффект HE-гранаты
    smoke: 'img/game/smoke.webp'          // облако дыма
  },
  load(key, src) {
    if (!src || this.images[key]) return;
    const img = new Image();
    img.src = src;
    img.onload = () => { this.images[key] = img; };
  },
  preloadAll() {
    Object.keys(this.skins).forEach(k => this.load(k, this.skins[k]));
    if (typeof GAME_CARDS_DB !== 'undefined') {
      Object.keys(GAME_CARDS_DB).forEach(id => {
        if (GAME_CARDS_DB[id].img) this.load(id, GAME_CARDS_DB[id].img);
      });
    }
  }
};

// Синтезатор звуков боя (строго osc -> gain -> filter -> destination)
const ArenaSound = {
  ctx: null,
  muted: false,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  playShot(isSniper) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = isSniper ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isSniper ? 260 : 420, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + (isSniper ? 0.18 : 0.09));
    gain.gain.setValueAtTime(isSniper ? 0.14 : 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (isSniper ? 0.19 : 0.10));
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);
    osc.connect(gain);
    gain.connect(filter);
    filter.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  },
  playBoom() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.35);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, t);
    osc.connect(gain);
    gain.connect(filter);
    filter.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.38);
  }
};

const ArenaGame = {
  active: false,
  mode: 'bot',
  timer: 150, // 2:30 как в Clash Royale
  rafId: null,
  lastTime: 0,
  W: 420,
  H: 640,
  myMoney: 2000,
  enemyMoney: 2000,
  maxMoney: 4000,
  selectedCardId: null,
  hand: new Array(),
  queue: new Array(),
  towers: new Array(),
  units: new Array(),
  projectiles: new Array(),
  particles: new Array(),
  floaters: new Array(),
  effects: new Array(),
  botTimer: 2.0,
  shakeTime: 0,

  initMatch(mode) {
    ArenaAssets.preloadAll();
    ArenaSound.init();
    this.mode = mode || 'bot';
    this.active = true;
    this.timer = 150;
    this.myMoney = 2000;
    this.enemyMoney = 2000;
    this.units = new Array();
    this.projectiles = new Array();
    this.particles = new Array();
    this.floaters = new Array();
    this.effects = new Array();
    this.botTimer = 1.8;

    // 6 вышек с усиленным запасом прочности (3200 HP пленты и 5500 HP база)
    this.towers = new Array(
      { id: 'en_A',   owner: 'enemy', main: false, x: 0.24, y: 0.22, hp: 3200, maxHp: 3200, cd: 0 },
      { id: 'en_B',   owner: 'enemy', main: false, x: 0.76, y: 0.22, hp: 3200, maxHp: 3200, cd: 0 },
      { id: 'en_Mid', owner: 'enemy', main: true,  x: 0.50, y: 0.11, hp: 5500, maxHp: 5500, cd: 0 },
      { id: 'my_A',   owner: 'me',    main: false, x: 0.24, y: 0.78, hp: 3200, maxHp: 3200, cd: 0 },
      { id: 'my_B',   owner: 'me',    main: false, x: 0.76, y: 0.78, hp: 3200, maxHp: 3200, cd: 0 },
      { id: 'my_Mid', owner: 'me',    main: true,  x: 0.50, y: 0.89, hp: 5500, maxHp: 5500, cd: 0 }
    );

    const shuffled = PLAYER_PROFILE.deck.slice().sort(() => Math.random() - 0.5);
    this.hand = shuffled.slice(0, 4);
    this.queue = shuffled.slice(4, 8);
    this.selectedCardId = this.hand.slice(0, 1).shift();

    if (typeof renderHandDock === 'function') renderHandDock();
    const ov = document.getElementById('arena-overlay');
    if (ov) ov.classList.add('hidden');

    cancelAnimationFrame(this.rafId);
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      if (this.active) this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  },
  selectCard(cid) {
    this.selectedCardId = cid;
    if (typeof renderHandDock === 'function') renderHandDock();
  },

  isZoneAllowed(owner, x, y, isSpell) {
    if (isSpell) return true;
    const isLeft = x < 0.5;
    if (owner === 'me') {
      const sideTw = this.towers.find(t => t.id === (isLeft ? 'en_A' : 'en_B'));
      const minY = (sideTw && sideTw.hp <= 0) ? 0.26 : 0.53;
      return y >= minY && y <= 0.92;
    } else {
      const sideTw = this.towers.find(t => t.id === (isLeft ? 'my_A' : 'my_B'));
      const maxY = (sideTw && sideTw.hp <= 0) ? 0.74 : 0.47;
      return y <= maxY && y >= 0.08;
    }
  },

  handleFieldTap(normX, normY) {
    if (!this.active || !this.selectedCardId) return;
    const st = getCardStats(this.selectedCardId);
    if (!st || this.myMoney < st.cost) return;

    const isDirectSpell = st.type === 'spell' && st.id !== 'smoke';
    const spawnX = Math.max(0.10, Math.min(0.90, normX));
    const spawnY = Math.max(0.08, Math.min(0.92, normY));

    // Если кликнули в красную запретную зону — подсвечиваем предупреждение и не тратим $
    if (!this.isZoneAllowed('me', spawnX, spawnY, isDirectSpell)) {
      this.floaters.push({ x: spawnX, y: spawnY, text: 'НЕЛЬЗЯ СТАВИТЬ!', color: '#fb7185', ttl: 0.7 });
      return;
    }

    this.myMoney -= st.cost;
    this.spawnCard('me', st, spawnX, spawnY);

    if (this.mode === 'p2p') {
      AppwriteDuel.sendMove(st.id, st.lvl, 1 - spawnX, 1 - spawnY);
    }

    const idx = this.hand.indexOf(this.selectedCardId);
    if (idx !== -1) {
      this.queue.push(this.selectedCardId);
      this.hand.splice(idx, 1, this.queue.shift());
      this.selectedCardId = this.hand.slice(0, 1).shift();
    }
    if (typeof renderHandDock === 'function') renderHandDock();
  },


  spawnCard(owner, st, x, y) {
    if (st.id === 'smoke') {
      this.effects.push({ x: x, y: y, id: 'smoke', owner: owner, r: 0.14, ttl: 6.5 });
      return;
    }

    if (st.type === 'spell') {
      ArenaSound.playBoom();

      //ЗОНА ОГНЯ
      this.shakeTime = 0.22;
      if (st.id === 'molotov') {
        this.effects.push({ x: x, y: y, id: 'fire', owner: owner, r: 0.15, ttl: 2.4, tickCd: 1.1, ticksLeft: 2, tickDmg: 80 });
      }

      const col = st.id === 'flash' ? '#fde047' : (st.id === 'molotov' ? '#f97316' : '#ef4444');
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.05 + Math.random() * 0.22;
        this.particles.push({ x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 3 + Math.random() * 4, color: col, ttl: 0.45 });
      }
      this.units.forEach(u => {
        if (u.owner !== owner && Math.hypot(u.x - x, u.y - y) <= 0.16) {
          u.hp -= st.dmg;
          this.floaters.push({ x: u.x, y: u.y - 0.03, text: '-' + st.dmg, color: col, ttl: 0.8 });
          if (st.id === 'flash') u.stun = 2.6;
        }
      });
      this.towers.forEach(tw => {
        if (tw.owner !== owner && tw.hp > 0 && Math.hypot(tw.x - x, tw.y - y) <= 0.16) {
          const tdmg = Math.round(st.dmg * 0.55);
          tw.hp = Math.max(0, tw.hp - tdmg);
          this.floaters.push({ x: tw.x, y: tw.y - 0.04, text: '-' + tdmg, color: col, ttl: 0.8 });
        }
      });
      return;
    }

    this.units.push({
      uid: Math.random().toString(36).slice(2, 8),
      owner: owner,
      id: st.id,
      name: st.name,
      x: x,
      y: y,
      hp: st.hp,
      maxHp: st.hp,
      dmg: st.dmg,
      range: 0.11 + st.range * 0.045,
      speed: st.speed * 0.065,
      atkCd: 0,
      stun: 0,
      bob: Math.random() * 6
    });

  },

  update(dt) {
    this.timer = Math.max(0, this.timer - dt);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    const mult = this.timer <= 45 ? 2 : 1; // Последние 45 сек — x2 экономика
    this.myMoney = Math.min(this.maxMoney, this.myMoney + 360 * mult * dt);
    this.enemyMoney = Math.min(this.maxMoney, this.enemyMoney + 360 * mult * dt);

    // ИИ бота: ставит бойцов на левый/правый мост, а гранату кидает только в ваших юнитов
    if (this.mode === 'bot') {
      this.botTimer -= dt;
      if (this.botTimer <= 0 && this.enemyMoney >= 1300) {
        const threat = this.units.find(u => u.owner === 'me' && u.y < 0.70);
        const unitPool = new Array('donk', 'm0NESY', 'NiKo', 'StRoGo');
        const pick = (threat && Math.random() < 0.35)
          ? (Math.random() < 0.5 ? 'he' : 'molotov')
          : unitPool.slice(Math.floor(Math.random() * unitPool.length)).shift();

        const bSt = getCardStats(pick, Math.max(1, Math.round(PLAYER_PROFILE.csr / 1000)));
        if (this.enemyMoney >= bSt.cost) {
          this.enemyMoney -= bSt.cost;
          const bx = threat ? threat.x : (Math.random() < 0.5 ? 0.24 : 0.76);
          const by = bSt.type === 'spell' ? (threat ? threat.y : 0.45) : 0.26;
          this.spawnCard('enemy', bSt, bx, by);
          this.botTimer = 2.6;
        }
      }
    }

    // Стрельба защитных вышек с вылетом цифр урона и учётом защиты Смока
    this.towers.forEach(tw => {
      if (tw.hp <= 0) return;
      if (tw.cd > 0) { tw.cd -= dt; return; }
      let closest = null, bestD = 0.27;
      this.units.forEach(u => {
        if (u.owner !== tw.owner && u.hp > 0) {
          const d = Math.hypot(u.x - tw.x, u.y - tw.y);
          if (d < bestD) { bestD = d; closest = u; }
        }
      });
      if (closest) {
        tw.cd = 0.95;
        const inSmoke = this.effects.some(ef => ef.id === 'smoke' && ef.owner === closest.owner && Math.hypot(ef.x - closest.x, ef.y - closest.y) <= ef.r);
        const finalDmg = inSmoke ? 32 : 65;
        closest.hp -= finalDmg;
        const col = tw.owner === 'me' ? '#38bdf8' : '#fb7185';
        this.projectiles.push({ x1: tw.x, y1: tw.y, x2: closest.x, y2: closest.y, color: col, ttl: 0.14 });
        this.floaters.push({ x: closest.x, y: closest.y - 0.03, text: '-' + finalDmg, color: col, ttl: 0.65 });
      }
    });

    // Движение юнитов через мосты и стрельба с учётом защиты Смока
    this.units.forEach(u => {
      if (u.hp <= 0) return;
      u.bob += dt * 10;
      if (u.stun > 0) { u.stun = Math.max(0, u.stun - dt); return; }
      if (u.atkCd > 0) u.atkCd -= dt;

      let target = null, bestD = u.range;
      this.units.forEach(o => {
        if (o.owner !== u.owner && o.hp > 0) {
          const d = Math.hypot(o.x - u.x, o.y - u.y);
          if (d <= bestD) { bestD = d; target = o; }
        }
      });

      if (!target) {
        const sideAlive = this.towers.some(t => t.owner !== u.owner && !t.main && t.hp > 0);
        this.towers.forEach(tw => {
          if (tw.owner !== u.owner && tw.hp > 0) {
            if (tw.main && sideAlive && u.x < 0.5 && this.towers.find(t => t.id === (u.owner === 'me' ? 'en_A' : 'my_A'))?.hp > 0) return;
            if (tw.main && sideAlive && u.x >= 0.5 && this.towers.find(t => t.id === (u.owner === 'me' ? 'en_B' : 'my_B'))?.hp > 0) return;
            const d = Math.hypot(tw.x - u.x, tw.y - u.y);
            if (d <= bestD) { bestD = d; target = tw; }
          }
        });
      }

      if (target) {
        if (u.atkCd <= 0) {
          u.atkCd = 0.85;
          const targetInSmoke = target.owner && this.effects.some(ef => ef.id === 'smoke' && ef.owner === target.owner && Math.hypot(ef.x - target.x, ef.y - target.y) <= ef.r);
          const dealt = targetInSmoke ? Math.round(u.dmg * 0.5) : u.dmg;
          target.hp = Math.max(0, target.hp - dealt);
          ArenaSound.playShot(u.range > 0.22);
          this.projectiles.push({ x1: u.x, y1: u.y, x2: target.x, y2: target.y, color: u.owner === 'me' ? '#fbbf24' : '#f43f5e', ttl: 0.14 });
          this.floaters.push({ x: target.x, y: target.y - 0.03, text: '-' + dealt, color: targetInSmoke ? '#94a3b8' : '#ffffff', ttl: 0.65 });
        }
        return;
      }


      // Маршрут к ближайшей живой вышке или базе через левый (0.24) или правый (0.76) мост
      const enemyMain = this.towers.find(t => t.owner !== u.owner && t.main);
      const sideTowers = this.towers.filter(t => t.owner !== u.owner && !t.main && t.hp > 0);
      let dest = enemyMain;
      if (sideTowers.length > 0) {
        dest = sideTowers.reduce((a, b) => Math.hypot(a.x - u.x, a.y - u.y) < Math.hypot(b.x - u.x, b.y - u.y) ? a : b);
      }
      if (!dest) return;

      const bridgeX = u.x < 0.5 ? 0.24 : 0.76;
      const needBridge = (u.owner === 'me' && u.y > 0.505) || (u.owner === 'enemy' && u.y < 0.495);
      const goalX = needBridge ? bridgeX : dest.x;
      const goalY = needBridge ? (u.owner === 'me' ? 0.48 : 0.52) : dest.y;

      const dx = goalX - u.x, dy = goalY - u.y;
      const dist = Math.hypot(dx, dy) || 1;
      u.x += (dx / dist) * u.speed * dt;
      u.y += (dy / dist) * u.speed * dt;
    });

    this.units = this.units.filter(u => u.hp > 0);
    // Тики горения Молотова и уменьшение таймера Смока/огня
    this.effects.forEach(ef => {
      ef.ttl -= dt;
      if (ef.id === 'fire' && ef.ticksLeft > 0) {
        ef.tickCd -= dt;
        if (ef.tickCd <= 0) {
          ef.tickCd = 1.1;
          ef.ticksLeft -= 1;
          this.units.forEach(u => {
            if (u.owner !== ef.owner && u.hp > 0 && Math.hypot(u.x - ef.x, u.y - ef.y) <= ef.r) {
              u.hp -= ef.tickDmg;
              this.floaters.push({ x: u.x, y: u.y - 0.03, text: '-' + ef.tickDmg, color: '#fb923c', ttl: 0.7 });
            }
          });
          this.towers.forEach(tw => {
            if (tw.owner !== ef.owner && tw.hp > 0 && Math.hypot(tw.x - ef.x, tw.y - ef.y) <= ef.r) {
              const td = Math.round(ef.tickDmg * 0.55);
              tw.hp = Math.max(0, tw.hp - td);
              this.floaters.push({ x: tw.x, y: tw.y - 0.04, text: '-' + td, color: '#fb923c', ttl: 0.7 });
            }
          });
        }
      }
    });
    this.effects = this.effects.filter(ef => ef.ttl > 0);
    this.projectiles.forEach(p => p.ttl -= dt);
    this.projectiles = this.projectiles.filter(p => p.ttl > 0);
    this.particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.ttl -= dt; });
    this.particles = this.particles.filter(pt => pt.ttl > 0);
    this.floaters.forEach(fl => { fl.y -= 0.04 * dt; fl.ttl -= dt; });
    this.floaters = this.floaters.filter(fl => fl.ttl > 0);

    const myMain = this.towers.find(t => t.owner === 'me' && t.main);
    const enMain = this.towers.find(t => t.owner === 'enemy' && t.main);
    if (enMain && enMain.hp <= 0) return this.finishMatch(true);
    if (myMain && myMain.hp <= 0) return this.finishMatch(false);
    if (this.timer <= 0) {
      const myAlive = this.towers.filter(t => t.owner === 'me' && t.hp > 0).length;
      const enAlive = this.towers.filter(t => t.owner === 'enemy' && t.hp > 0).length;
      return this.finishMatch(myAlive >= enAlive);
    }
    if (typeof updateHudNumbers === 'function') updateHudNumbers();
  },

  finishMatch(isWin) {
    this.active = false;
    if (this.mode === 'p2p' && AppwriteDuel.roomId && AppwriteDuel.isHost) {
      const rid = AppwriteDuel.roomId;
      const url = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections/rooms/documents';
      fetch(url, {
        method: 'POST',
        headers: CloudBridge.headers(),
        body: JSON.stringify({
          documentId: 'end_' + rid,
          data: { room_id: rid, status: isWin ? 'host_won' : 'guest_won', last_move: '' }
        })
      }).catch(() => {});
    }
    AppwriteDuel.roomId = null;
    const deltaCsr = isWin ? 28 : -16;
    const reward = isWin ? 150 : 35;
    PLAYER_PROFILE.csr = Math.max(100, PLAYER_PROFILE.csr + deltaCsr);
    PLAYER_PROFILE.coins += reward;
    if (isWin) PLAYER_PROFILE.wins += 1; else PLAYER_PROFILE.losses += 1;
    CloudBridge.saveProfile(PLAYER_PROFILE);
    if (typeof showMatchResult === 'function') showMatchResult(isWin, deltaCsr, reward);
  },

  draw() {
    const canvas = document.getElementById('arena-canvas');
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext('2d');
    const W = rect.width, H = rect.height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.save();
    if (this.shakeTime > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);

    // 1. Фон арены (картинка img/game/arena-bg.webp или тактическая сетка)
    const bgImg = ArenaAssets.images.bg;
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, W, H);
    } else {
      const tile = W / 10;
      for (let r = 0; r < Math.ceil(H / tile); r++) {
        for (let c = 0; c < 10; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#182232' : '#131c29';
          ctx.fillRect(c * tile, r * tile, tile + 0.5, tile + 0.5);
        }
      }
    }

    // 2. Дорожки флангов A (0.24) и B (0.76)
    ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
    ctx.fillRect(W * 0.24 - 18, H * 0.12, 36, H * 0.76);
    ctx.fillRect(W * 0.76 - 18, H * 0.12, 36, H * 0.76);

    // 3. Центральный канал и два моста (поддержка river.webp и bridge.webp)
    const riverImg = ArenaAssets.images.river;
    if (riverImg && riverImg.complete && riverImg.naturalWidth > 0) {
      ctx.drawImage(riverImg, 0, H * 0.475, W, H * 0.05);
    } else {
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, H * 0.475, W, H * 0.05);
    }

    const bridgeImg = ArenaAssets.images.bridge;
    [0.24, 0.76].forEach(bx => {
      if (bridgeImg && bridgeImg.complete && bridgeImg.naturalWidth > 0) {
        ctx.drawImage(bridgeImg, W * bx - 24, H * 0.46, 48, H * 0.08);
      } else {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(W * bx - 22, H * 0.465, 44, H * 0.07);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(W * bx - 22, H * 0.465, 44, H * 0.07);
      }
    });
    // Подсветка запретной зоны высадки при активной карте бойца/смока
    const selStats = (this.active && this.selectedCardId) ? getCardStats(this.selectedCardId) : null;
    if (selStats && (selStats.type !== 'spell' || selStats.id === 'smoke')) {
      const enA = this.towers.find(t => t.id === 'en_A');
      const enB = this.towers.find(t => t.id === 'en_B');
      const leftLimitY = (enA && enA.hp <= 0) ? 0.26 : 0.53;
      const rightLimitY = (enB && enB.hp <= 0) ? 0.26 : 0.53;

      ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
      ctx.fillRect(0, 0, W * 0.5, H * leftLimitY);
      ctx.fillRect(W * 0.5, 0, W * 0.5, H * rightLimitY);

      ctx.strokeStyle = 'rgba(251, 113, 133, 0.65)';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, H * leftLimitY);
      ctx.lineTo(W * 0.5, H * leftLimitY);
      ctx.lineTo(W * 0.5, H * rightLimitY);
      ctx.lineTo(W, H * rightLimitY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. Отрисовка 6 вышек (поддержка base-my.webp, tower-my.webp и т.д.)
    this.towers.forEach(tw => {
      if (tw.hp <= 0) return;
      const tx = tw.x * W, ty = tw.y * H;
      const sz = tw.main ? 26 : 23;
      const skinKey = (tw.main ? 'base_' : 'tower_') + (tw.owner === 'me' ? 'my' : 'en');
      const twImg = ArenaAssets.images[skinKey];

      if (twImg && twImg.complete && twImg.naturalWidth > 0) {
        ctx.drawImage(twImg, tx - sz, ty - sz, sz * 2, sz * 2);
      } else {
        ctx.fillStyle = tw.owner === 'me' ? '#0284c7' : '#e11d48';
        ctx.beginPath();
        ctx.roundRect(tx - sz, ty - sz, sz * 2, sz * 2, 8);
        ctx.fill();
        ctx.strokeStyle = tw.main ? '#fbbf24' : '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tw.main ? 'БАЗА' : (tw.x < 0.5 ? 'ПЛЕНТ A' : 'ПЛЕНТ B'), tx, ty + 3);
      }

      const bw = sz * 2.2;
      ctx.fillStyle = '#090d14';
      ctx.fillRect(tx - bw / 2, ty - sz - 10, bw, 5);
      ctx.fillStyle = tw.owner === 'me' ? '#38bdf8' : '#fb7185';
      ctx.fillRect(tx - bw / 2, ty - sz - 10, bw * (tw.hp / tw.maxHp), 5);
    });

    // Отрисовка зон дыма (Smoke)
    this.effects.forEach(ef => {
      if (ef.id === 'smoke') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.beginPath();
        ctx.arc(ef.x * W, ef.y * H, ef.r * W, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (ef.id === 'fire') {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
        ctx.beginPath();
        ctx.arc(ef.x * W, ef.y * H, ef.r * W, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    // Отрисовка бойцов с круглыми аватарками или инициалами
    this.units.forEach(u => {
      const ux = u.x * W, uy = u.y * H + Math.sin(u.bob) * 2.2;
      const rad = 18;

      ctx.save();
      ctx.beginPath();
      ctx.arc(ux, uy, rad, 0, Math.PI * 2);
      ctx.clip();
      const img = ArenaAssets.images[u.id];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, ux - rad, uy - rad, rad * 2, rad * 2);
      } else {
        ctx.fillStyle = u.owner === 'me' ? '#d97706' : '#be123c';
        ctx.fillRect(ux - rad, uy - rad, rad * 2, rad * 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Unbounded, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(u.name.slice(0, 2).toUpperCase(), ux, uy + 4);
      }
      ctx.restore();

      ctx.strokeStyle = u.stun > 0 ? '#fde047' : (u.owner === 'me' ? '#fbbf24' : '#fb7185');
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ux, uy, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#090d14';
      ctx.fillRect(ux - 16, uy - rad - 7, 32, 4);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(ux - 16, uy - rad - 7, 32 * (u.hp / u.maxHp), 4);
    });

    // Трассеры выстрелов, частицы и цифры урона
    this.projectiles.forEach(p => {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x1 * W, p.y1 * H);
      ctx.lineTo(p.x2 * W, p.y2 * H);
      ctx.stroke();
    });
    this.particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x * W, pt.y * H, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
    this.floaters.forEach(fl => {
      ctx.fillStyle = fl.color;
      ctx.font = 'bold 12px Unbounded, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fl.text, fl.x * W, fl.y * H);
    });

    ctx.restore();
  }
};

// Облачный движок дуэлей 1 на 1 через Appwrite (мгновенное удаление прочитанных ходов = 0 дублей)
const AppwriteDuel = {
  roomId: null,
  isHost: false,
  pollId: null,
  seenKeys: new Array(),
  waitStartedAt: 0,

  startPolling() {
    clearInterval(this.pollId);
    this.pollId = setInterval(() => this.tickNetwork(), 700);
  },

  resetInviteState(msg) {
    this.roomId = null;
    this.isHost = false;
    this.waitStartedAt = 0;
    this.seenKeys = new Array();
    const btn = document.getElementById('btn-send-duel');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('opacity-50', 'pointer-events-none');
      btn.textContent = msg || 'Запустить дуэль 1×1';
    }
  },

  async tickNetwork() {
    if (!CloudBridge.enabled) return;
    const base = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections';
    const myId = PLAYER_PROFILE.cs2tap_id;

    // 1. Входящие приглашения проверяем только в лобби
    if (!ArenaGame.active && !this.roomId) {
      try {
        const res = await fetch(base + '/invites/documents/' + myId, { headers: CloudBridge.headers() });
        if (res.ok) {
          const doc = await res.json();
          await fetch(base + '/invites/documents/' + myId, { method: 'DELETE', headers: CloudBridge.headers() }).catch(() => {});
          if (doc && doc.from_id && (Date.now() - Number(doc.ts || 0) < 30000)) {
            if (typeof showIncomingInvite === 'function') showIncomingInvite(doc);
          }
        }
      } catch (e) {}
      return;
    }

    // 2. Читаем свежие события комнаты (limit 100 + удаление прочитанного чужого хода)
    if (this.roomId) {
      if (this.isHost && !ArenaGame.active && (Date.now() - this.waitStartedAt > 25000)) {
        this.resetInviteState('Время вышло • Вызвать снова');
        return;
      }
      try {
        const q1 = encodeURIComponent('{"method":"equal","attribute":"room_id","values":["' + this.roomId + '"]}');
        const q2 = encodeURIComponent('{"method":"limit","values":[100]}');
        const res = await fetch(base + '/rooms/documents?queries[]=' + q1 + '&queries[]=' + q2, {
          headers: CloudBridge.headers()
        });
        if (!res.ok) return;
        const json = await res.json();
        const docs = json.documents || new Array();

        docs.forEach(d => {
          if (this.isHost && d.status === 'declined' && !ArenaGame.active) {
            this.resetInviteState('Отклонено • Вызвать снова');
            return;
          }
          if (this.isHost && d.status === 'accepted' && !ArenaGame.active) {
            const rid = this.roomId;
            this.resetInviteState('Запустить дуэль 1×1');
            this.roomId = rid;
            this.isHost = true;
            startBattleMode('p2p');
            return;
          }
          if (ArenaGame.active && (d.status === 'host_won' || d.status === 'guest_won')) {
            const iWon = (this.isHost && d.status === 'host_won') || (!this.isHost && d.status === 'guest_won');
            ArenaGame.finishMatch(iWon);
            return;
          }
          if (d.last_move) {
            const mv = JSON.parse(d.last_move);
            if (mv.s && mv.s !== myId && mv.k && !this.seenKeys.includes(mv.k)) {
              this.seenKeys.push(mv.k);
              // Удаляем прочитанный ход из базы, чтобы не было дублей
              fetch(base + '/rooms/documents/' + d.$id, { method: 'DELETE', headers: CloudBridge.headers() }).catch(() => {});

              if (mv.c) {
                const st = getCardStats(mv.c, mv.l || 1);
                ArenaGame.spawnCard('enemy', st, mv.x, mv.y);
              }

              if (!this.isHost && ArenaGame.active) {
                if (typeof mv.t === 'number') ArenaGame.timer = mv.t;
                if (mv.tw) {
                  const mapMirror = { en_A: 'my_B', en_B: 'my_A', en_Mid: 'my_Mid', my_A: 'en_B', my_B: 'en_A', my_Mid: 'en_Mid' };
                  ArenaGame.towers.forEach(tw => {
                    const hostTwId = mapMirror[tw.id];
                    if (hostTwId && typeof mv.tw[hostTwId] === 'number') tw.hp = mv.tw[hostTwId];
                  });
                }
              }
            }
          }
        });
        // Каждые ~2.1 сек хост синхронизирует таймер и HP башен, даже если никто не ставит карты
        if (this.isHost && ArenaGame.active) {
          this.syncCounter = (this.syncCounter || 0) + 1;
          if (this.syncCounter % 3 === 0) {
            this.sendMove('', 1, 0, 0);
          }
        }
      } catch (e) {}
    }
  },

  async sendInvite(friendTapId) {
    const target = (friendTapId || '').trim().toUpperCase();
    if (!target.startsWith('TAP-')) return alert('Введи корректный ID в формате TAP-XXXX');
    if (target === PLAYER_PROFILE.cs2tap_id) return alert('Нельзя вызвать самого себя!');

    this.roomId = 'duel_' + Date.now() + '_' + Math.floor(Math.random() * 999);
    this.isHost = true;
    this.waitStartedAt = Date.now();
    this.seenKeys = new Array();
    const base = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections';

    await fetch(base + '/rooms/documents', {
      method: 'POST',
      headers: CloudBridge.headers(),
      body: JSON.stringify({ documentId: this.roomId, data: { room_id: this.roomId, status: 'waiting', last_move: '' } })
    });

    await fetch(base + '/invites/documents/' + target, { method: 'DELETE', headers: CloudBridge.headers() }).catch(() => {});
    await fetch(base + '/invites/documents', {
      method: 'POST',
      headers: CloudBridge.headers(),
      body: JSON.stringify({
        documentId: target,
        data: { to_id: target, from_id: PLAYER_PROFILE.cs2tap_id, from_nick: PLAYER_PROFILE.nickname || PLAYER_PROFILE.cs2tap_id, room_id: this.roomId, ts: String(Date.now()) }
      })
    });
  },

  async acceptInvite(doc) {
    this.roomId = doc.room_id;
    this.isHost = false;
    this.seenKeys = new Array();
    const base = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections';
    await fetch(base + '/rooms/documents', {
      method: 'POST',
      headers: CloudBridge.headers(),
      body: JSON.stringify({ documentId: 'acc_' + this.roomId, data: { room_id: this.roomId, status: 'accepted', last_move: '' } })
    });
    startBattleMode('p2p');
  },

  async declineInvite(doc) {
    if (!doc || !doc.room_id) return;
    const base = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections';
    await fetch(base + '/rooms/documents', {
      method: 'POST',
      headers: CloudBridge.headers(),
      body: JSON.stringify({ documentId: 'dec_' + doc.room_id, data: { room_id: doc.room_id, status: 'declined', last_move: '' } })
    }).catch(() => {});
  },

  async sendMove(cardId, lvl, x, y) {
    if (!this.roomId) return;
    const base = CloudBridge.endpoint + '/databases/' + CloudBridge.dbId + '/collections';
    const key = Math.random().toString(36).slice(2, 9);
    const twSnap = {};
    if (this.isHost) ArenaGame.towers.forEach(t => { twSnap[t.id] = Math.round(t.hp); });
    const payload = JSON.stringify({
      s: PLAYER_PROFILE.cs2tap_id,
      k: key,
      c: cardId,
      l: lvl,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      t: this.isHost ? Math.floor(ArenaGame.timer) : null,
      tw: this.isHost ? twSnap : null
    });
    await fetch(base + '/rooms/documents', {
      method: 'POST',
      headers: CloudBridge.headers(),
      body: JSON.stringify({ documentId: 'mv_' + key, data: { room_id: this.roomId, status: 'move', last_move: payload } })
    }).catch(() => {});
  }
};



// Безопасный Fullscreen без чёрного экрана при выходе
function toggleArenaFullscreen() {
  const wrap = document.getElementById('arena-fullscreen-wrap');
  if (!wrap) return;
  const isNowFull = wrap.classList.toggle('arena-is-fullscreen');
  document.body.style.overflow = isNowFull ? 'hidden' : '';
  if (isNowFull && wrap.requestFullscreen) {
    wrap.requestFullscreen().catch(() => {});
  } else if (!isNowFull && document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  setTimeout(() => ArenaGame.draw(), 80);
}

document.addEventListener('fullscreenchange', () => {
  const wrap = document.getElementById('arena-fullscreen-wrap');
  if (wrap && !document.fullscreenElement) {
    wrap.classList.remove('arena-is-fullscreen');
    document.body.style.overflow = '';
    setTimeout(() => ArenaGame.draw(), 80);
  }
});
