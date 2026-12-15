// ============================================================================
// CS2TAP ARENA: TACTICAL CLASH — Ядро профилей, карт и синхронизации (2026)
// ============================================================================

const GAME_CARDS_DB = {
  donk:    { id: 'donk',    name: 'donk',    type: 'unit',  cost: 1600, hp: 420, dmg: 115, range: 1, speed: 1.4, img: 'img/players/donk.webp',   desc: 'Агрессивный энтри-фраггер. Высокая скорость и урон вблизи.' },
  m0NESY:  { id: 'm0NESY',  name: 'm0NESY',  type: 'unit',  cost: 2000, hp: 310, dmg: 195, range: 3, speed: 1.0, img: 'img/players/m0nesy.webp', desc: 'Снайпер с AWP. Стреляет через 3 клетки, огромный крит.' },
  s1mple:  { id: 's1mple',  name: 's1mple',  type: 'unit',  cost: 2200, hp: 460, dmg: 175, range: 2, speed: 1.1, img: 'img/players/s1mple.webp', desc: 'Легенда CS. Универсальный снайпер и рифлер.' },
  ZywOo:   { id: 'ZywOo',   name: 'ZywOo',   type: 'unit',  cost: 1900, hp: 440, dmg: 155, range: 2, speed: 1.1, img: 'img/players/zywoo.webp',  desc: 'Стабильный клатчер с точным выстрелом.' },
  NiKo:    { id: 'NiKo',    name: 'NiKo',    type: 'unit',  cost: 1500, hp: 390, dmg: 130, range: 2, speed: 1.2, img: 'img/players/niko.webp',   desc: 'Мастер Deagle и AK-47. Быстрая зачистка линии.' },
  StRoGo:  { id: 'StRoGo',  name: 'StRoGo',  type: 'unit',  cost: 1300, hp: 360, dmg: 105, range: 1, speed: 1.3, img: '', desc: 'Бесстрашный пушер. Дешёвый и быстрый размен.' },
  flash:   { id: 'flash',   name: 'Флешка',  type: 'spell', cost: 600,  hp: 0,   dmg: 35,  range: 1, speed: 0,   img: '',                        desc: 'Ослепляет врагов на клетке на 2.5 сек (остановка атаки).' },
  molotov: { id: 'molotov', name: 'Молотов', type: 'spell', cost: 1000, hp: 0,   dmg: 180, range: 1, speed: 0,   img: '',                        desc: 'Выжигает клетку и наносит 180 урона врагам и вышке.' },
  he:      { id: 'he',      name: 'HE-Гран.',type: 'spell', cost: 800,  hp: 0,   dmg: 140, range: 1, speed: 0,   img: '',                        desc: 'Мгновенный взрыв по выбранной клетке.' },
  smoke:   { id: 'smoke',   name: 'Смок',    type: 'spell', cost: 900,  hp: 260, dmg: 0,   range: 1, speed: 0,   img: '',                        desc: 'Ставит дымовую завесу-щит, принимающую урон на себя.' }
};

const DEFAULT_DECK = ['donk', 'm0NESY', 'NiKo', 'StRoGo', 'flash', 'molotov', 'he', 'smoke'];

// Адаптер облачной синхронизации (готов под Firebase Realtime Database без затирания прогресса)
const CloudBridge = {
  enabled: false, // Переключится в true после вставки конфига Firebase
  firebaseUrl: '', // Например: 'https://firebasedatabase.app'

  loadProfile() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('cs2tap_arena_profile'));
    } catch (e) {}

    if (!saved || !saved.cs2tap_id) {
      const randNum = Math.floor(1000 + Math.random() * 8999);
      saved = {
        cs2tap_id: 'TAP-' + randNum,
        nickname: 'Player_' + randNum,
        isAdmin: false,
        csr: 1000,
        coins: 600,
        wins: 0,
        losses: 0,
        deck: DEFAULT_DECK.slice(),
        cardsLevel: { donk: 1, m0NESY: 1, s1mple: 1, ZywOo: 1, NiKo: 1, StRoGo: 1, flash: 1, molotov: 1, he: 1, smoke: 1 },
        friends: new Array(),
        updatedAt: Date.now()
      };
      this.saveProfile(saved);
    }
    return saved;
  },

  saveProfile(profile) {
    profile.updatedAt = Date.now();
    localStorage.setItem('cs2tap_arena_profile', JSON.stringify(profile));
    if (this.enabled && this.firebaseUrl) {
      this.syncToFirebase(profile);
    }
  },

  // Слияние прогресса без потери нафармленных монет/уровней при подключении облака
  mergeProfiles(localP, cloudP) {
    if (!cloudP) return localP;
    const mergedLevels = Object.assign({}, localP.cardsLevel);
    if (cloudP.cardsLevel) {
      Object.keys(cloudP.cardsLevel).forEach(k => {
        mergedLevels[k] = Math.max(mergedLevels[k] || 1, cloudP.cardsLevel[k] || 1);
      });
    }
    return {
      cs2tap_id: localP.isAdmin ? 'TAP-0000' : (cloudP.cs2tap_id || localP.cs2tap_id),
      nickname: localP.nickname || cloudP.nickname,
      isAdmin: Boolean(localP.isAdmin || cloudP.isAdmin),
      csr: Math.max(localP.csr || 1000, cloudP.csr || 1000),
      coins: Math.max(localP.coins || 0, cloudP.coins || 0),
      wins: Math.max(localP.wins || 0, cloudP.wins || 0),
      losses: Math.max(localP.losses || 0, cloudP.losses || 0),
      deck: localP.deck && localP.deck.length === 8 ? localP.deck : (cloudP.deck || DEFAULT_DECK.slice()),
      cardsLevel: mergedLevels,
      friends: Array.from(new Set((localP.friends || new Array()).concat(cloudP.friends || new Array()))),
      updatedAt: Date.now()
    };
  },

  async syncToFirebase(profile) {
    try {
      const res = await fetch(this.firebaseUrl + '/profiles/' + profile.cs2tap_id + '.json');
      const cloudData = res.ok ? await res.json() : null;
      const safeData = this.mergeProfiles(profile, cloudData);
      localStorage.setItem('cs2tap_arena_profile', JSON.stringify(safeData));
      await fetch(this.firebaseUrl + '/profiles/' + safeData.cs2tap_id + '.json', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(safeData)
      });
    } catch (err) {}
  }
};

let PLAYER_PROFILE = CloudBridge.loadProfile();

// Активация кодов разработчика (PANICHKA -> TAP-0000, PANICHKA2 -> TAP-1111 + 100 000 монет) // АДМИН
function claimAdminTap0000(secretCode) {
  const clean = (secretCode || '').trim().toUpperCase();
  if (clean === 'PANICHKA' || clean === 'PANICHKA2') {
    PLAYER_PROFILE.cs2tap_id = clean === 'PANICHKA' ? 'TAP-0000' : 'TAP-1111';
    PLAYER_PROFILE.isAdmin = true;
    PLAYER_PROFILE.coins = Math.max(PLAYER_PROFILE.coins, 100000);
    CloudBridge.saveProfile(PLAYER_PROFILE);
    return true;
  }
  return false;
}

// Расчёт характеристик карты с учётом её уровня прокачки (+10% за уровень)
function getCardStats(cardId, level) {
  const base = GAME_CARDS_DB[cardId];
  const lvl = level || (PLAYER_PROFILE.cardsLevel[cardId] || 1);
  const mult = 1 + (lvl - 1) * 0.10;
  return {
    id: base.id,
    name: base.name,
    type: base.type,
    cost: base.cost,
    lvl: lvl,
    hp: Math.round(base.hp * mult),
    dmg: Math.round(base.dmg * mult),
    range: base.range,
    speed: base.speed,
    img: base.img,
    desc: base.desc
  };
}
