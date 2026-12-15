let chColor = '#00ff00';
let colorCode = 1;
let currentBindCat = 'Все';

function initUI() {
  if (typeof lucide !== 'undefined') lucide.createIcons();

  // Кнопки 13 про-игроков с подсветкой активного
  const presetsBox = document.getElementById('pro-presets-container');
  if (presetsBox && typeof PRO_PRESETS !== 'undefined') {
    Object.keys(PRO_PRESETS).forEach(player => {
      const btn = document.createElement('button');
      btn.textContent = player;
      btn.dataset.player = player;
      btn.className = 'pro-preset-btn px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-amber-500/20 hover:text-amber-400 border border-slate-700 text-xs font-semibold transition';
      btn.onclick = () => applyPreset(player);
      presetsBox.appendChild(btn);
    });
  }

  renderBindsList();
  updateCrosshair();
  updateRadar();
  generateConfig();
  calcSensitivity();
  renderProSensTable();
  renderWeaponsTable('Все', document.getElementById('wp-btn-all'));
  renderLaunchOptions();

  const initialHash = window.location.hash.replace('#', '');
  renderGuidesData();
  if (['home', 'crosshair', 'binds', 'fps', 'tools', 'guides'].includes(initialHash)) {
    switchTab(initialHash);
  }
  const pracEl = document.getElementById('prac-command');
  if (pracEl && typeof PRACTICE_COMMANDS !== 'undefined') pracEl.value = PRACTICE_COMMANDS;
}

function setBindCategory(cat, btnEl) {
  currentBindCat = cat;
  document.querySelectorAll('.bind-cat-btn').forEach(b => {
    b.className = 'bind-cat-btn px-3 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 text-xs font-semibold transition';
  });
  if (btnEl) {
    btnEl.className = 'bind-cat-btn px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold transition shadow-[0_0_12px_rgba(245,158,11,0.35)]';
  }
  renderBindsList();
}

function toggleBindItem(id, isChecked) {
  const item = CONFIG_OPTIONS.find(o => o.id === id);
  if (item) item.checked = isChecked;
  renderBindsList();
  generateConfig();
}

function toggleAllVisibleBinds(state) {
  if (typeof CONFIG_OPTIONS === 'undefined') return;
  const query = (document.getElementById('bind-search')?.value || '').toLowerCase().trim();

  CONFIG_OPTIONS.forEach(opt => {
    const matchCat = currentBindCat === 'Все' || opt.cat === currentBindCat;
    const matchText = !query || opt.title.toLowerCase().includes(query) || opt.desc.toLowerCase().includes(query) || opt.cmd.toLowerCase().includes(query);
    if (matchCat && matchText) {
      opt.checked = state;
    }
  });

  renderBindsList();
  generateConfig();
}

function renderBindsList() {
  const bindsBox = document.getElementById('binds-list-container');
  if (!bindsBox || typeof CONFIG_OPTIONS === 'undefined') return;

  const query = (document.getElementById('bind-search')?.value || '').toLowerCase().trim();
  bindsBox.innerHTML = '';

  const filtered = CONFIG_OPTIONS.filter(opt => {
    const matchCat = currentBindCat === 'Все' || opt.cat === currentBindCat;
    const matchText = !query || opt.title.toLowerCase().includes(query) || opt.desc.toLowerCase().includes(query) || opt.cmd.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    bindsBox.innerHTML = '<div class="text-center py-8 text-sm text-slate-400">Ничего не найдено по вашему запросу</div>';
    return;
  }

  filtered.forEach(opt => {
    const label = document.createElement('label');
    label.className = 'flex items-start gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer hover:border-amber-500/40 transition';
    label.innerHTML = `
      <input type="checkbox" ${opt.checked ? 'checked' : ''} onchange="toggleBindItem('${opt.id}', this.checked)" class="cs-check mt-0.5">
      <div class="flex-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-medium text-white">${opt.title}</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400 shrink-0">${opt.cat}</span>
        </div>
        <div class="text-xs text-slate-400 mt-0.5">${opt.desc}</div>
      </div>
    `;
    bindsBox.appendChild(label);
  });

    const selectAllCb = document.getElementById('binds-select-all');
  if (selectAllCb) {
    selectAllCb.checked = filtered.length > 0 && filtered.every(opt => opt.checked);
  }
  const countEl = document.getElementById('binds-selected-count');
  if (countEl) {
    const totalChecked = CONFIG_OPTIONS.filter(o => o.checked).length;
    countEl.textContent = `Выбрано: ${totalChecked} из ${CONFIG_OPTIONS.length}`;
  }
}

function generateConfig() {
  if (typeof CONFIG_OPTIONS === 'undefined') return;
  const lines = ['// Сгенерировано на CS2TAP.RU (Актуально 2026)', ''];
  CONFIG_OPTIONS.filter(opt => opt.checked).forEach(opt => lines.push(opt.cmd));
  lines.push('', 'host_writeconfig');
  const out = document.getElementById('cfg-output');
  if (out) out.value = lines.join('\n');
}
function switchTab(name) {
  const tabs = new Array('home', 'crosshair', 'binds', 'fps', 'tools', 'guides');
  tabs.forEach(t => {
    const sec = document.getElementById('section-' + t);
    const btn = document.getElementById('tab-' + t);
    if (sec) {
      if (t === name) {
        sec.classList.remove('hidden', 'tab-animate');
        void sec.offsetWidth;
        sec.classList.add('tab-animate');
      } else {
        sec.classList.add('hidden');
      }
    }
    if (btn) {
      btn.className = t === name
        ? 'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-black transition'
        : 'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-800 transition';
    }
  });
  if (history.replaceState) {
    history.replaceState(null, '', name === 'home' ? window.location.pathname : '#' + name);
  }
}

function setMapBg(mapKey, btnEl) {
  const box = document.getElementById('preview-box');
  if (!box || typeof MAP_BACKGROUNDS === 'undefined' || !MAP_BACKGROUNDS[mapKey]) return;

  box.style.backgroundImage = MAP_BACKGROUNDS[mapKey];
  box.style.backgroundSize = 'cover';
  box.style.backgroundPosition = 'center';

  document.querySelectorAll('.map-bg-btn').forEach(b => {
    b.className = 'map-bg-btn px-2.5 py-1 rounded-lg text-slate-300 hover:bg-slate-800 font-semibold transition';
  });
  if (btnEl) {
    btnEl.className = 'map-bg-btn px-2.5 py-1 rounded-lg bg-amber-500 text-black font-bold transition shadow-[0_0_10px_rgba(245,158,11,0.4)]';
  }
}

function setColor(hex, btnEl) {
  chColor = hex;
  const map = { '#00ff00': 1, '#ffff00': 2, '#00ffff': 4, '#ffffff': 5, '#ff3b30': 0, '#ff2d95': 5, '#ff9500': 2 };
  colorCode = map[hex] !== undefined ? map[hex] : 1;

  document.querySelectorAll('.ch-color-btn').forEach(b => {
    b.classList.remove('ring-2', 'ring-amber-400', 'scale-110');
  });
  if (btnEl) {
    btnEl.classList.add('ring-2', 'ring-amber-400', 'scale-110');
  }
  updateCrosshair();
}

function updateCrosshair() {
  const sizeEl = document.getElementById('inp-size');
  if (!sizeEl) return;

  const size = parseFloat(sizeEl.value);
  const thick = parseFloat(document.getElementById('inp-thick').value);
  const gap = parseFloat(document.getElementById('inp-gap').value);
  const alphaEl = document.getElementById('inp-alpha');
  const alpha = alphaEl ? parseInt(alphaEl.value) : 255;
  const dot = document.getElementById('inp-dot').checked;
  const outline = document.getElementById('inp-outline').checked;
  const tStyle = document.getElementById('inp-tstyle')?.checked || false;
  const recoil = document.getElementById('inp-recoil')?.checked || false;

  document.getElementById('val-size').textContent = size;
  document.getElementById('val-thick').textContent = thick;
  document.getElementById('val-gap').textContent = gap;
  if (document.getElementById('val-alpha')) document.getElementById('val-alpha').textContent = alpha;

  const pxSize = size * 4;
  const pxThick = thick * 2;
  const pxGap = (gap + 4) * 2;
  const shadow = outline ? '0 0 0 1px #000' : 'none';
  const opacity = (alpha / 255).toFixed(2);

  ['ch-top', 'ch-bottom', 'ch-left', 'ch-right', 'ch-dot'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.backgroundColor = chColor;
    el.style.boxShadow = shadow;
    el.style.opacity = opacity;
  });

  const top = document.getElementById('ch-top');
  top.classList.toggle('hidden', tStyle);
  top.style.width = pxThick + 'px'; top.style.height = pxSize + 'px';
  top.style.transform = `translateY(-${pxGap + pxSize / 2}px)`;

  const bottom = document.getElementById('ch-bottom');
  bottom.style.width = pxThick + 'px'; bottom.style.height = pxSize + 'px';
  bottom.style.transform = `translateY(${pxGap + pxSize / 2}px)`;

  const left = document.getElementById('ch-left');
  left.style.height = pxThick + 'px'; left.style.width = pxSize + 'px';
  left.style.transform = `translateX(-${pxGap + pxSize / 2}px)`;

  const right = document.getElementById('ch-right');
  right.style.height = pxThick + 'px'; right.style.width = pxSize + 'px';
  right.style.transform = `translateX(${pxGap + pxSize / 2}px)`;

  const dotEl = document.getElementById('ch-dot');
  dotEl.classList.toggle('hidden', !dot);
  dotEl.style.width = pxThick + 'px'; dotEl.style.height = pxThick + 'px';

  document.getElementById('ch-command').value =
    `cl_crosshairsize ${size}; cl_crosshairthickness ${thick}; cl_crosshairgap ${gap}; cl_crosshairalpha ${alpha}; cl_crosshairdot ${dot ? 1 : 0}; cl_crosshair_drawoutline ${outline ? 1 : 0}; cl_crosshair_t ${tStyle ? 1 : 0}; cl_crosshair_recoil ${recoil ? 1 : 0}; cl_crosshaircolor ${colorCode};`;
}

function moveCrosshairPreview(e) {
  const stage = document.getElementById('ch-stage');
  const ch = document.getElementById('ch-preview');
  if (!stage || !ch) return;
  const rect = stage.getBoundingClientRect();
  const offsetX = e.clientX - rect.left - rect.width / 2;
  const offsetY = e.clientY - rect.top - rect.height / 2;
  ch.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
}

function resetCrosshairPreview() {
  const ch = document.getElementById('ch-preview');
  if (ch) ch.style.transform = 'translate(0px, 0px)';
}

function applyPreset(player) {
  if (typeof PRO_PRESETS === 'undefined') return;
  const p = PRO_PRESETS[player];
  if (!p) return;

  document.querySelectorAll('.pro-preset-btn').forEach(btn => {
    btn.className = btn.dataset.player === player
      ? 'pro-preset-btn px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-400 text-xs font-bold transition shadow-[0_0_12px_rgba(245,158,11,0.3)]'
      : 'pro-preset-btn px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-amber-500/20 hover:text-amber-400 border border-slate-700 text-xs font-semibold transition';
  });

  document.getElementById('inp-size').value = p.size;
  document.getElementById('inp-thick').value = p.thick;
  document.getElementById('inp-gap').value = p.gap;
  if (document.getElementById('inp-alpha')) document.getElementById('inp-alpha').value = 255;
  document.getElementById('inp-dot').checked = p.dot;
  document.getElementById('inp-outline').checked = p.outline;
  if (document.getElementById('inp-tstyle')) document.getElementById('inp-tstyle').checked = false;
  if (document.getElementById('inp-recoil')) document.getElementById('inp-recoil').checked = false;
  setColor(p.color);
}

function copyText(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  input.select();
  navigator.clipboard.writeText(input.value);
  const span = btn.querySelector('span');
  if (span) {
    const old = span.textContent;
    span.textContent = 'Готово!';
    setTimeout(() => span.textContent = old, 1500);
  }
}

function downloadCfg() {
  const out = document.getElementById('cfg-output');
  if (!out) return;
  const blob = new Blob([out.value], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'autoexec.cfg';
  a.click();
}

function stepInput(id, delta, min, max, decimals) {
  const el = document.getElementById(id);
  if (!el) return;
  const current = parseFloat(el.value) || 0;
  const next = Math.max(min, Math.min(max, +(current + delta).toFixed(decimals)));
  el.value = decimals > 0 ? next.toFixed(decimals) : next;
  calcSensitivity();
}

function calcSensitivity() {
  const dpiEl = document.getElementById('inp-dpi');
  if (!dpiEl) return;
  const dpi = parseFloat(dpiEl.value) || 800;
  const sens = parseFloat(document.getElementById('inp-sens').value) || 1;
  const fromGame = document.getElementById('inp-from-game').value;
  const mult = typeof SENS_MULTIPLIERS !== 'undefined' ? (SENS_MULTIPLIERS[fromGame] || 1) : 1;
  const cs2Sens = fromGame === 'cs2' ? sens : +(sens * mult).toFixed(3);
  document.getElementById('res-cs2-sens').textContent = cs2Sens;
  document.getElementById('res-edpi').textContent = Math.round(dpi * cs2Sens);
  document.getElementById('sens-cmd').value = `sensitivity ${cs2Sens};`;
}

function renderProSensTable() {
  const tbody = document.getElementById('pro-sens-tbody');
  if (!tbody || typeof PRO_SENS_LIST === 'undefined') return;
  tbody.innerHTML = '';

  PRO_SENS_LIST.forEach(p => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-800/70 hover:bg-slate-800/40 transition';
    tr.innerHTML = `
      <td class="py-2.5 px-2 font-semibold text-white">${p.name}</td>
      <td class="py-2.5 px-2 text-slate-400">${p.dpi}</td>
      <td class="py-2.5 px-2 text-amber-400 font-mono">${p.sens}</td>
      <td class="py-2.5 px-2 text-slate-300 font-semibold">${p.edpi}</td>
      <td class="py-2.5 px-2 text-right">
        <button onclick="copyDirectSens('sensitivity ${p.sens};', this)" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-black text-[11px] font-semibold text-slate-200 transition">Копировать</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function copyDirectSens(cmd, btn) {
  navigator.clipboard.writeText(cmd);
  const old = btn.textContent;
  btn.textContent = 'Готово!';
  setTimeout(() => btn.textContent = old, 1200);
}

function renderLaunchOptions() {
  const box = document.getElementById('launch-opts-container');
  if (!box || typeof LAUNCH_OPTIONS_LIST === 'undefined') return;
  LAUNCH_OPTIONS_LIST.forEach(item => {
    const label = document.createElement('label');
    label.className = 'relative group flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/40 border border-slate-800/90 hover:border-amber-500/40 text-xs text-slate-300 cursor-pointer transition';
    label.innerHTML = `
      <div class="flex items-center gap-2.5">
        <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="buildLaunchCmd()" data-flag="${item.flag}" class="launch-cb cs-check">
        <span class="group-hover:text-white transition">${item.label}</span>
      </div>
      <span class="w-4 h-4 rounded-full bg-slate-800 text-amber-400 text-[10px] font-bold flex items-center justify-center shrink-0">?</span>
      <div class="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-0 bottom-full mb-2 w-72 p-3 rounded-xl bg-[#0d1017] border border-amber-500/40 shadow-2xl text-[11px] text-slate-300 leading-relaxed z-30">
        <div class="font-semibold text-amber-400 mb-1">${item.flag}</div>
        ${item.tip}
      </div>
    `;
    box.appendChild(label);
  });
  buildLaunchCmd();
}

function buildLaunchCmd() {
  const hzEl = document.getElementById('inp-hz');
  const outEl = document.getElementById('launch-cmd');
  if (!hzEl || !outEl) return;
  const parts = [`-freq ${hzEl.value}`];
  document.querySelectorAll('.launch-cb:checked').forEach(cb => parts.push(cb.dataset.flag));
  outEl.value = parts.join(' ');
}

function renderWeaponsTable(filterCat, btnEl) {
  const tbody = document.getElementById('weapons-tbody');
  if (!tbody || typeof WEAPONS_STATS === 'undefined') return;

  document.querySelectorAll('.wp-filter-btn').forEach(b => {
    b.className = 'wp-filter-btn px-3.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 font-semibold transition';
  });
  if (btnEl) {
    btnEl.className = 'wp-filter-btn px-3.5 py-1.5 rounded-lg bg-amber-500 text-black font-bold transition shadow-[0_0_12px_rgba(245,158,11,0.4)]';
  }

  tbody.innerHTML = '';
  tbody.classList.remove('tab-animate');
  void tbody.offsetWidth;
  tbody.classList.add('tab-animate');

  const list = !filterCat || filterCat === 'Все'
    ? WEAPONS_STATS
    : WEAPONS_STATS.filter(w => w.cat === filterCat);

  list.forEach(w => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-800/70 hover:bg-slate-800/40 transition';
    const isOneShot = w.headHelmet.includes('Ваншот');
    tr.innerHTML = `
      <td class="py-3 px-3 font-bold text-white text-sm">${w.name}</td>
      <td class="py-3 px-3 text-slate-400 text-sm">${w.cat}</td>
      <td class="py-3 px-3 text-emerald-400 font-mono text-sm">${w.price}</td>
      <td class="py-3 px-3 text-amber-400 font-mono text-sm">${w.killReward}</td>
      <td class="py-3 px-3 text-sm ${isOneShot ? 'text-rose-400 font-semibold' : 'text-slate-200'}">${w.headHelmet}</td>
      <td class="py-3 px-3 text-slate-200 text-sm">${w.chestArmor}</td>
      <td class="py-3 px-3 text-slate-400 text-right font-mono text-sm">${w.pen}</td>
    `;
    tbody.appendChild(tr);
  });
}

// 1. ИМПОРТ ПРИЦЕЛА ИЗ КОНСОЛЬНЫХ КОМАНД
function importCrosshair() {
  const raw = (document.getElementById('ch-import-input')?.value || '').trim();
  if (!raw) return;

  const getVal = (cmd) => {
    const m = raw.match(new RegExp(cmd + '\\s+([\\d.-]+)', 'i'));
    return m ? parseFloat(m[1]) : null;
  };

  const size = getVal('cl_crosshairsize');
  const thick = getVal('cl_crosshairthickness');
  const gap = getVal('cl_crosshairgap');
  const alpha = getVal('cl_crosshairalpha');
  const dot = getVal('cl_crosshairdot');
  const outline = getVal('cl_crosshair_drawoutline');
  const color = getVal('cl_crosshaircolor');

  if (size !== null) document.getElementById('inp-size').value = Math.max(0, Math.min(10, size));
  if (thick !== null) document.getElementById('inp-thick').value = Math.max(0.5, Math.min(5, thick));
  if (gap !== null) document.getElementById('inp-gap').value = Math.max(-5, Math.min(5, gap));
  if (alpha !== null && document.getElementById('inp-alpha')) document.getElementById('inp-alpha').value = Math.max(50, Math.min(255, alpha));
  if (dot !== null) document.getElementById('inp-dot').checked = dot === 1;
  if (outline !== null) document.getElementById('inp-outline').checked = outline === 1;

  const colorMap = { 0: '#ff3b30', 1: '#00ff00', 2: '#ffff00', 4: '#00ffff', 5: '#ffffff' };
  if (color !== null && colorMap[color]) setColor(colorMap[color]);
  else updateCrosshair();

  document.getElementById('ch-import-input').value = '';
}

// 2. КОНСТРУКТОР РАДАРА CS2
function updateRadar() {
  const scaleEl = document.getElementById('rad-scale');
  if (!scaleEl) return;

  const scale = parseFloat(scaleEl.value);
  const hudScale = parseFloat(document.getElementById('rad-hud').value);
  const iconScale = parseFloat(document.getElementById('rad-icon').value);
  const centered = document.getElementById('rad-center').checked;

  document.getElementById('val-rad-scale').textContent = scale.toFixed(2);
  document.getElementById('val-rad-hud').textContent = hudScale.toFixed(2);
  document.getElementById('val-rad-icon').textContent = iconScale.toFixed(1);

  // Меняем диаметр внешнего круга радара от 116px до 156px
  const outerCircle = document.getElementById('radar-outer-circle');
  if (outerCircle) {
    const diameter = Math.round(116 + (hudScale - 0.8) * 80);
    outerCircle.style.width = diameter + 'px';
    outerCircle.style.height = diameter + 'px';
  }

  // Масштаб карты внутри круга (strictly clipped)
  const mapVis = document.getElementById('radar-map-vis');
  if (mapVis) {
    const zoom = 0.65 + scale * 0.5;
    mapVis.style.transform = `scale(${zoom.toFixed(2)})`;
  }

  document.querySelectorAll('.radar-dot-vis').forEach(d => {
    d.style.transform = `scale(${(0.75 + iconScale * 0.5).toFixed(2)})`;
  });

  document.getElementById('radar-cmd').value =
    `cl_radar_scale ${scale}; cl_hud_radar_scale ${hudScale}; cl_radar_icon_scale_min ${iconScale}; cl_radar_always_centered ${centered ? 1 : 0};`;
}

// 3. МИНИ-АИМ-ТРЕНАЖЁР (30 СЕКУНД)
let aimTimer = null, aimTimeLeft = 30, aimHits = 0, aimClicks = 0, aimActive = false;

function startAimTrainer() {
  const arena = document.getElementById('aim-arena');
  if (!arena) return;

  clearInterval(aimTimer);
  aimTimeLeft = 30;
  aimHits = 0;
  aimClicks = 0;
  aimActive = true;

  document.getElementById('aim-overlay').classList.add('hidden');
  updateAimHUD();
  spawnAimTargets();

  aimTimer = setInterval(() => {
    aimTimeLeft--;
    updateAimHUD();
    if (aimTimeLeft <= 0) finishAimTrainer();
  }, 1000);
}

function spawnAimTargets() {
  const arena = document.getElementById('aim-arena');
  arena.querySelectorAll('.aim-target').forEach(t => t.remove());
  for (let i = 0; i < 3; i++) createSingleTarget(arena);
}

function createSingleTarget(arena) {
  const t = document.createElement('button');
  t.className = 'aim-target absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-amber-400 border-2 border-white shadow-[0_0_15px_#f59e0b] hover:scale-110 transition-transform cursor-crosshair';
  t.style.left = (12 + Math.random() * 76).toFixed(1) + '%';
  t.style.top = (16 + Math.random() * 68).toFixed(1) + '%';
  t.onmousedown = (e) => {
    e.stopPropagation();
    if (!aimActive) return;
    aimHits++;
    aimClicks++;
    updateAimHUD();
    t.remove();
    createSingleTarget(arena);
  };
  arena.appendChild(t);
}

function registerAimMiss() {
  if (!aimActive) return;
  aimClicks++;
  updateAimHUD();
}

function updateAimHUD() {
  document.getElementById('aim-time').textContent = aimTimeLeft + 'с';
  document.getElementById('aim-hits').textContent = aimHits;
  const acc = aimClicks > 0 ? Math.round((aimHits / aimClicks) * 100) : 100;
  document.getElementById('aim-acc').textContent = acc + '%';
}

function finishAimTrainer() {
  aimActive = false;
  clearInterval(aimTimer);
  const arena = document.getElementById('aim-arena');
  arena.querySelectorAll('.aim-target').forEach(t => t.remove());

  const best = Math.max(aimHits, parseInt(localStorage.getItem('cs2tap_aim_best') || '0'));
  localStorage.setItem('cs2tap_aim_best', best);

  const acc = aimClicks > 0 ? Math.round((aimHits / aimClicks) * 100) : 0;
  document.getElementById('aim-result-text').textContent = `Попаданий: ${aimHits} • Точность: ${acc}% • Рекорд: ${best}`;
  document.getElementById('aim-overlay').classList.remove('hidden');
}

// Разворачивание аим-тренажёра в большое модальное окно поверх сайта
let aimExpanded = false;
function toggleAimExpand() {
  const card = document.getElementById('aim-card-wrapper');
  const backdrop = document.getElementById('aim-modal-backdrop');
  const arena = document.getElementById('aim-arena');
  const btnText = document.getElementById('aim-expand-text');
  if (!card || !backdrop || !arena) return;

  aimExpanded = !aimExpanded;
  if (aimExpanded) {
    backdrop.classList.remove('hidden');
    card.className = 'fixed inset-0 m-auto w-[85vw] max-w-5xl h-[75vh] z-50 card rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-[0_0_80px_rgba(0,0,0,0.95)] border-amber-500/40';
    arena.classList.remove('h-56');
    arena.classList.add('flex-1');
    if (btnText) btnText.textContent = 'Свернуть';
  } else {
    backdrop.classList.add('hidden');
    card.className = 'lg:col-span-6 card rounded-2xl p-6 flex flex-col justify-between space-y-3';
    arena.classList.add('h-56');
    arena.classList.remove('flex-1');
    if (btnText) btnText.textContent = 'Развернуть';
  }
}
// Отрисовка справочника консольных команд и рейтингов Premier во вкладке «Гайды»
function renderGuidesData() {
  renderConsoleCommands();
  const ranksBox = document.getElementById('premier-ranks-container');
  if (ranksBox && typeof PREMIER_RANKS !== 'undefined') {
    ranksBox.innerHTML = '';
    PREMIER_RANKS.forEach(r => {
      const div = document.createElement('div');
      div.className = 'flex items-center justify-between gap-3 p-3 rounded-xl bg-black/40 border border-slate-800/80';
      div.innerHTML = `
        <div class="flex items-center gap-3">
          <span class="w-3 h-3 rounded-full shrink-0" style="background:${r.hex}; box-shadow: 0 0 10px ${r.hex};"></span>
          <div>
            <div class="text-sm font-bold text-white">${r.range} CSR <span class="text-xs font-normal text-slate-400">(${r.colorName})</span></div>
            <div class="text-xs text-slate-400">${r.desc}</div>
          </div>
        </div>
      `;
      ranksBox.appendChild(div);
    });
  }
  renderCallouts('Mirage', document.getElementById('co-btn-mirage'));
}

function renderConsoleCommands() {
  const tbody = document.getElementById('console-cmds-tbody');
  if (!tbody || typeof CONSOLE_COMMANDS_DB === 'undefined') return;
  const q = (document.getElementById('cmd-search')?.value || '').toLowerCase().trim();
  tbody.innerHTML = '';

  CONSOLE_COMMANDS_DB.filter(c => !q || c.cmd.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q))
    .forEach(c => {
      const tr = document.createElement('tr');
      tr.className = 'border-b border-slate-800/70 hover:bg-slate-800/40 transition';
      tr.innerHTML = `
        <td class="py-2.5 px-3 font-mono text-xs text-amber-400 font-semibold">${c.cmd}</td>
        <td class="py-2.5 px-3 text-xs text-slate-400">${c.cat}</td>
        <td class="py-2.5 px-3 text-xs sm:text-sm text-slate-300">${c.desc}</td>
        <td class="py-2.5 px-3 text-right">
          <button onclick="copyDirectSens('${c.cmd}', this)" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-black text-[11px] font-semibold text-slate-200 transition">Копировать</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
}
// Отрисовка позиций (Callouts) по активным картам CS2
function renderCallouts(mapName, btnEl) {
  const box = document.getElementById('callouts-grid-container');
  if (!box || typeof MAP_CALLOUTS_DB === 'undefined') return;

  document.querySelectorAll('.callout-map-btn').forEach(b => {
    b.className = 'callout-map-btn px-3.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 text-xs font-semibold transition';
  });
  if (btnEl) {
    btnEl.className = 'callout-map-btn px-3.5 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold transition shadow-[0_0_12px_rgba(245,158,11,0.35)]';
  }

  box.innerHTML = '';
  box.classList.remove('tab-animate');
  void box.offsetWidth;
  box.classList.add('tab-animate');

  const spots = MAP_CALLOUTS_DB[mapName] || [];
  spots.forEach(item => {
    const card = document.createElement('div');
    card.className = 'p-4 rounded-xl bg-black/45 border border-slate-800/90 hover:border-amber-500/40 space-y-1.5 transition';
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="font-bold text-white text-sm">${item.spot}</span>
        <span class="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">${item.zone}</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${item.desc}</p>
    `;
    box.appendChild(card);
  });
}

// Переход с Главной страницы на конкретную статью во вкладке «Гайды»
function openGuideArticle(anchorId) {
  window.location.href = 'guides#' + anchorId;
}


window.addEventListener('DOMContentLoaded', initUI);
