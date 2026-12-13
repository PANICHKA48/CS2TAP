// Актуальная база прицелов 13 про-игроков CS2 (конец 2026)
const PRO_PRESETS = {
  donk: { size: 1.5, thick: 1, gap: -3, dot: false, outline: false, color: '#00ffff' },
  m0NESY: { size: 2, thick: 0.5, gap: -3, dot: false, outline: false, color: '#ffff00' },
  s1mple: { size: 1, thick: 0.5, gap: -3, dot: false, outline: false, color: '#00ffff' },
  ZywOo: { size: 1.5, thick: 0.5, gap: -3, dot: false, outline: false, color: '#00ff00' },
  NiKo: { size: 1, thick: 0.5, gap: -4, dot: false, outline: false, color: '#00ff00' },
  b1t: { size: 1, thick: 0.5, gap: -3, dot: false, outline: false, color: '#00ff00' },
  ropz: { size: 2, thick: 0.5, gap: -2, dot: false, outline: false, color: '#00ff00' },
  sh1ro: { size: 1.5, thick: 0.5, gap: -3, dot: false, outline: false, color: '#00ffff' },
  jL: { size: 1.5, thick: 1, gap: -3, dot: false, outline: false, color: '#00ff00' },
  flameZ: { size: 2, thick: 1, gap: -2, dot: false, outline: true, color: '#ffffff' },
  broky: { size: 1.5, thick: 0.5, gap: -3, dot: false, outline: false, color: '#00ff00' },
  frozen: { size: 1.5, thick: 1, gap: -3, dot: false, outline: false, color: '#00ffff' },
  device: { size: 2, thick: 1, gap: -3, dot: false, outline: true, color: '#00ff00' }
};

// Фоны карт CS2 для окна предпросмотра
const MAP_BACKGROUNDS = {
  dark: 'radial-gradient(circle, #1e293b 0%, #090b0e 100%)',
  mirage: 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.4)), url("img/mirage.jpg")',
  dust2: 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.4)), url("img/dust2.jpg")',
  inferno: 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.4)), url("img/inferno.jpg")'
};

// Актуальные бинды и команды для autoexec.cfg CS2 (24 рабочих команды)
const CONFIG_OPTIONS = [
  { id: 'b1', cat: 'Движение', title: 'Прыжок на колёсико мыши (вверх и вниз)', desc: 'Идеально для распрыжки и стабильного баннихопа', cmd: 'bind "mwheeldown" "+jump"; bind "mwheelup" "+jump";', checked: true },
  { id: 'b2', cat: 'Движение', title: 'Дополнительный прыжок на клавишу V (для гранат)', desc: 'Удобная кнопка под большой палец для ручного Jumpthrow', cmd: 'bind "v" "+jump";', checked: true },
  { id: 'b3', cat: 'Движение', title: 'Прямой опрос клавиатуры (Raw Keyboard)', desc: 'Убирает задержку обработки нажатий клавиш стрейфа', cmd: 'cl_input_enable_raw_keyboard 1;', checked: true },
  { id: 'b4', cat: 'Движение', title: 'Быстрое приседание с прыжком (Crouch Jump на Space)', desc: 'Помогает легко запрыгивать на высокие ящики (Mirage, Dust 2)', cmd: 'alias "+cjump" "+jump; +duck"; alias "-cjump" "-jump; -duck"; bind "space" "+cjump";', checked: false },

  { id: 'b5', cat: 'Гранаты', title: 'Быстрое доставание флешки на клавишу F', desc: 'Моментальный выбор световой гранаты без перебора слотов', cmd: 'bind "f" "slot7";', checked: true },
  { id: 'b6', cat: 'Гранаты', title: 'Быстрое доставание дыма на клавишу X', desc: 'Мгновенный выбор дымовой гранаты (Smoke)', cmd: 'bind "x" "slot8";', checked: true },
  { id: 'b7', cat: 'Гранаты', title: 'Быстрое доставание Молотова на клавишу C', desc: 'Мгновенный выбор коктейля Молотова / зажигательной', cmd: 'bind "c" "slot10";', checked: false },
  { id: 'b8', cat: 'Гранаты', title: 'Быстрое доставание осколочной гранаты на G', desc: 'Мгновенный выбор HE-гранаты в бою', cmd: 'bind "g" "slot6";', checked: false },
  { id: 'b9', cat: 'Гранаты', title: 'Прицел на весь экран для раскидок на клавишу T', desc: 'Увеличивает линии прицела на весь экран для точного наведения смоков', cmd: 'bind "t" "toggle cl_crosshairsize 1.5 1000";', checked: true },

  { id: 'b10', cat: 'Оружие', title: 'Быстрый сброс бомбы на клавишу N', desc: 'Выбрасывает C4 одним нажатием без переключения в руки', cmd: 'bind "n" "slot3; slot5; drop; lastinv";', checked: true },
  { id: 'b11', cat: 'Оружие', title: 'Быстрое переключение на нож и обратно на Q (Quick Switch)', desc: 'Сбивает зум AWP/Scout после выстрела зажатием клавиши Q', cmd: 'alias "+qswitch" "slot3"; alias "-qswitch" "lastinv"; bind "q" "+qswitch";', checked: false },
  { id: 'b12', cat: 'Оружие', title: 'Осмотр оружия + очистка консоли на клавишу L', desc: 'Удобный осмотр скина с одновременной очисткой консоли (не трогает чат на Y)', cmd: 'bind "l" "+lookatweapon; clear";', checked: false },

  { id: 'b13', cat: 'Радар и звук', title: 'Быстрый мут тиммейтов в клатче на клавишу Z', desc: 'Одним нажатием отключает и включает голосовой чат команды', cmd: 'bind "z" "toggle voice_modenable 0 1";', checked: true },
  { id: 'b14', cat: 'Радар и звук', title: 'Зум радара на CapsLock', desc: 'Приближает и отдаляет миникарту для просмотра всей карты', cmd: 'bind "capslock" "toggle cl_radar_scale 0.4 0.85";', checked: true },
  { id: 'b15', cat: 'Радар и звук', title: 'Увеличение громкости шагов при зажатии Shift', desc: 'При тихой ходьбе звук шагов противников становится громче', cmd: 'alias "+incvol" "incrementvar volume 0 2 0.3; +sprint"; alias "-incvol" "incrementvar volume 0 2 -0.3; -sprint"; bind "shift" "+incvol";', checked: false },
  { id: 'b16', cat: 'Радар и звук', title: 'Отцентрованный радар с обзором всей карты', desc: 'Радар не крутится и показывает позиции на всей карте сразу', cmd: 'cl_radar_always_centered 0; cl_radar_scale 0.45;', checked: true },

  { id: 'b17', cat: 'Интерфейс', title: 'Показ FPS и пинга в углу экрана', desc: 'Включает встроенную телеметрию CS2 без сторонних программ', cmd: 'cl_hud_telemetry_frametime_show 2; cl_hud_telemetry_ping_show 2;', checked: true },
  { id: 'b18', cat: 'Интерфейс', title: 'Убрать тряску рук при беге', desc: 'Отключает лишнее раскачивание ствола в движении', cmd: 'cl_usenewbob false;', checked: true },
  { id: 'b19', cat: 'Интерфейс', title: 'Включить консоль разработчика', desc: 'Активирует вызов консоли по клавише ~ (Ё)', cmd: 'con_enable 1;', checked: true },
  { id: 'b20', cat: 'Интерфейс', title: 'Скрыть подсказки инструктора в игре', desc: 'Убирает всплывающие советы про установку бомбы и заложников', cmd: 'gameinstructor_enable 0;', checked: true },

  { id: 'b21', cat: 'Сеть и FPS', title: 'Снять ограничение FPS в игре', desc: 'Убирает искусственный потолок кадров (fps_max 0)', cmd: 'fps_max 0; fps_max_ui 120;', checked: true },
  { id: 'b22', cat: 'Сеть и FPS', title: 'Минимальная задержка тикрейта', desc: 'Уменьшает инпут-лаг при обработке кадров', cmd: 'engine_low_latency_sleep_after_client_tick true;', checked: true },
  { id: 'b23', cat: 'Сеть и FPS', title: 'Отключить трассеры пуль от первого лица', desc: 'Убирает отвлекающие линии пуль и слегка стабилизирует FPS', cmd: 'r_drawtracers_firstperson 0;', checked: false },
  { id: 'b24', cat: 'Сеть и FPS', title: 'Максимальный допустимый пинг поиска 65 мс', desc: 'Подбирает только ближайшие серверы с низким пингом', cmd: 'mm_dedicated_search_maxping 65;', checked: false },
  { id: 'b25', cat: 'Сеть и FPS', title: 'Максимальная пропускная способность сети (rate 1000000)', desc: 'Убирает задержки при обмене пакетами на быстром интернете', cmd: 'rate 1000000;', checked: true },
  { id: 'b26', cat: 'Сеть и FPS', title: 'Компактный график сети в углу (cq_netgraph 1)', desc: 'Показывает стабильность соединения и потерю пакетов', cmd: 'cq_netgraph 1;', checked: false },

  { id: 'b27', cat: 'Интерфейс', title: 'Запретить открытие меню закупки на клавишу E', desc: 'Не даёт случайно открыть магазин в бою при подборе оружия', cmd: 'cl_use_opens_buy_menu 0;', checked: true },
  { id: 'b28', cat: 'Интерфейс', title: 'Всегда показывать инвентарь справа снизу', desc: 'Иконки оружия и гранат не скрываются во время раунда', cmd: 'cl_showloadout 1;', checked: true },
  { id: 'b29', cat: 'Интерфейс', title: 'Убрать надпись сборки CS2 в левом нижнем углу', desc: 'Делает экран чище без технических цифр версии', cmd: 'r_show_build_info false;', checked: true },
  { id: 'b30', cat: 'Интерфейс', title: 'Голубой цвет интерфейса HUD (cl_hud_color 5)', desc: 'Контрастный киберспортивный цвет таймера и здоровья', cmd: 'cl_hud_color 5;', checked: false },

  { id: 'b31', cat: 'Оружие', title: 'Прицел следует за отдачей при зажиме', desc: 'Помогает контролировать спрей из AK-47 и M4 (cl_crosshair_recoil 1)', cmd: 'cl_crosshair_recoil 1;', checked: false },
  { id: 'b32', cat: 'Оружие', title: 'Убрать задержку выхода из зума AWP / Scout', desc: 'Мгновенное снятие прицела после выстрела без лишней паузы', cmd: 'cl_sniper_delay_unscope 0;', checked: true },

  { id: 'b33', cat: 'Радар и звук', title: 'Оставлять звук игры при сворачивании (Alt+Tab)', desc: 'Вы услышите начало раунда, даже если свернули CS2', cmd: 'snd_mute_losefocus 0;', checked: true },
  { id: 'b34', cat: 'Радар и звук', title: 'Отключить музыку в главном меню', desc: 'Убирает фоновую музыку при запуске игры', cmd: 'snd_menumusic_volume 0;', checked: true },
  { id: 'b35', cat: 'Радар и звук', title: 'Тихий сигнал 10 секунд до взрыва C4', desc: 'Помогает точно понять, успеваете ли вы разминировать бомбу', cmd: 'snd_tensecondwarning_volume 0.15;', checked: true },
  { id: 'b36', cat: 'Радар и звук', title: 'Автоматически мутить текстовый чат врагов', desc: 'Скрывает провокации и спам от команды соперника', cmd: 'cl_mute_enemy_team 1;', checked: false }
];


// Параметры запуска Steam с подробными подсказками для тултипов
const LAUNCH_OPTIONS_LIST = [
  { label: 'Автозапуск конфига (+exec autoexec.cfg)', flag: '+exec autoexec.cfg', checked: true, tip: 'Автоматически применяет все ваши бинды и настройки из файла autoexec.cfg при каждом запуске CS2.' },
  { label: 'Высокий приоритет процесса (-high)', flag: '-high', checked: true, tip: 'Заставляет Windows выделять процессу cs2.exe больше ресурсов процессора, снижая фоновые фризы.' },
  { label: 'Мягкие частицы (-softparticlesdefaultoff)', flag: '-softparticlesdefaultoff', checked: false, tip: 'Упрощает расчёт пересечения дыма и взрывов с картой. Помогает избежать просадок FPS в смоках на слабых GPU.' },
  { label: 'Использовать 8 потоков ЦП (-threads 8)', flag: '-threads 8', checked: false, tip: 'Жёстко задаёт количество потоков процессора для Source 2. Полезно для процессоров с E-ядрами (Intel 12–14 поколений).' },
  { label: 'Рендер Vulkan (-vulkan)', flag: '-vulkan', checked: false, tip: 'Переключает графику с DirectX 11 на Vulkan API. Часто даёт более ровный график времени кадра на видеокартах AMD.' },
  { label: 'Отключить Reflex (-noreflex)', flag: '-noreflex', checked: false, tip: 'Отключает NVIDIA Reflex на уровне движка, если вы настраиваете задержку напрямую через драйвер видеокарты.' }
];

const SENS_MULTIPLIERS = { valorant: 3.181818, apex: 1.0, fortnite: 0.2525 };

// Актуальная база DPI, чувствительности и eDPI 13 про-игроков CS2 (конец 2026)
const PRO_SENS_LIST = [
  { name: 'donk', dpi: 800, sens: 1.25, edpi: 1000 },
  { name: 'm0NESY', dpi: 400, sens: 2.30, edpi: 920 },
  { name: 's1mple', dpi: 400, sens: 3.09, edpi: 1236 },
  { name: 'ZywOo', dpi: 400, sens: 1.95, edpi: 780 },
  { name: 'NiKo', dpi: 400, sens: 1.35, edpi: 540 },
  { name: 'b1t', dpi: 400, sens: 1.42, edpi: 568 },
  { name: 'ropz', dpi: 400, sens: 1.77, edpi: 708 },
  { name: 'sh1ro', dpi: 800, sens: 1.04, edpi: 832 },
  { name: 'jL', dpi: 800, sens: 1.00, edpi: 800 },
  { name: 'flameZ', dpi: 400, sens: 2.20, edpi: 880 },
  { name: 'broky', dpi: 400, sens: 1.90, edpi: 760 },
  { name: 'frozen', dpi: 400, sens: 2.15, edpi: 860 },
  { name: 'device', dpi: 400, sens: 1.90, edpi: 760 }
];

const PRACTICE_COMMANDS = 'sv_cheats 1; bot_kick; mp_warmup_end; mp_freezetime 0; mp_roundtime_defuse 60; mp_buy_anywhere 1; mp_maxmoney 60000; mp_startmoney 60000; sv_infinite_ammo 1; ammo_grenade_limit_total 5; sv_grenade_trajectory_prac_pipreview 1; sv_showimpacts 1; mp_restartgame 1;';

// Полный справочник оружия CS2: цена, награда за килл, урон и пробитие брони
const WEAPONS_STATS = [
  // Винтовки
  { name: 'AK-47', cat: 'Винтовки', price: '$2700', killReward: '$300', headHelmet: '111 (Ваншот)', chestArmor: '27 (4 пули)', pen: '77.5%' },
  { name: 'M4A1-S', cat: 'Винтовки', price: '$2900', killReward: '$300', headHelmet: '92 (2 пули)', chestArmor: '33 (4 пули)', pen: '70%' },
  { name: 'M4A4', cat: 'Винтовки', price: '$3000', killReward: '$300', headHelmet: '92 (2 пули)', chestArmor: '23 (5 пуль)', pen: '70%' },
  { name: 'AWP', cat: 'Винтовки', price: '$4750', killReward: '$100', headHelmet: '448 (Ваншот)', chestArmor: '115 (Ваншот)', pen: '97.5%' },
  { name: 'SSG 08 (Scout)', cat: 'Винтовки', price: '$1700', killReward: '$300', headHelmet: '299 (Ваншот)', chestArmor: '74 (2 пули)', pen: '85%' },
  { name: 'Galil AR', cat: 'Винтовки', price: '$1800', killReward: '$300', headHelmet: '93 (2 пули)', chestArmor: '23 (5 пуль)', pen: '77.5%' },
  { name: 'FAMAS', cat: 'Винтовки', price: '$1950', killReward: '$300', headHelmet: '84 (2 пули)', chestArmor: '21 (5 пуль)', pen: '70%' },
  { name: 'AUG', cat: 'Винтовки', price: '$3300', killReward: '$300', headHelmet: '100 (Ваншот в упор)', chestArmor: '25 (4 пули)', pen: '90%' },
  { name: 'SG 553', cat: 'Винтовки', price: '$3000', killReward: '$300', headHelmet: '120 (Ваншот)', chestArmor: '30 (4 пули)', pen: '100%' },
  { name: 'SCAR-20 / G3SG1', cat: 'Винтовки', price: '$5000', killReward: '$300', headHelmet: '263 (Ваншот)', chestArmor: '65 (2 пули)', pen: '82.5%' },

  // Пистолеты
  { name: 'Desert Eagle', cat: 'Пистолеты', price: '$700', killReward: '$300', headHelmet: '249 (Ваншот)', chestArmor: '58 (2 пули)', pen: '93.2%' },
  { name: 'USP-S / P2000', cat: 'Пистолеты', price: '$200', killReward: '$300', headHelmet: '70 (2 пули)', chestArmor: '17 (6 пуль)', pen: '50.5%' },
  { name: 'Glock-18', cat: 'Пистолеты', price: '$200', killReward: '$300', headHelmet: '56 (2 пули)', chestArmor: '14 (8 пуль)', pen: '47%' },
  { name: 'P250', cat: 'Пистолеты', price: '$300', killReward: '$300', headHelmet: '96 (Ваншот в упор)', chestArmor: '24 (5 пуль)', pen: '64%' },
  { name: 'Five-SeveN', cat: 'Пистолеты', price: '$500', killReward: '$300', headHelmet: '116 (Ваншот в упор)', chestArmor: '29 (4 пули)', pen: '91.1%' },
  { name: 'Tec-9', cat: 'Пистолеты', price: '$500', killReward: '$300', headHelmet: '119 (Ваншот в упор)', chestArmor: '29 (4 пули)', pen: '90.6%' },
  { name: 'CZ75-Auto', cat: 'Пистолеты', price: '$500', killReward: '$100', headHelmet: '96 (Ваншот в упор)', chestArmor: '24 (5 пуль)', pen: '77.6%' },
  { name: 'Dual Berettas', cat: 'Пистолеты', price: '$300', killReward: '$300', headHelmet: '87 (2 пули)', chestArmor: '21 (5 пуль)', pen: '57.5%' },
  { name: 'R8 Revolver', cat: 'Пистолеты', price: '$600', killReward: '$300', headHelmet: '320 (Ваншот)', chestArmor: '80 (2 пули)', pen: '93.2%' },

  // Пистолеты-пулемёты (ПП)
  { name: 'MP9', cat: 'ПП', price: '$1250', killReward: '$600', headHelmet: '61 (2 пули)', chestArmor: '15 (7 пуль)', pen: '60%' },
  { name: 'MAC-10', cat: 'ПП', price: '$1050', killReward: '$600', headHelmet: '65 (2 пули)', chestArmor: '16 (7 пуль)', pen: '57.5%' },
  { name: 'MP7', cat: 'ПП', price: '$1500', killReward: '$600', headHelmet: '71 (2 пули)', chestArmor: '17 (6 пуль)', pen: '62.5%' },
  { name: 'MP5-SD', cat: 'ПП', price: '$1500', killReward: '$600', headHelmet: '66 (2 пули)', chestArmor: '16 (7 пуль)', pen: '62.5%' },
  { name: 'UMP-45', cat: 'ПП', price: '$1200', killReward: '$600', headHelmet: '90 (2 пули)', chestArmor: '22 (5 пуль)', pen: '65%' },
  { name: 'P90', cat: 'ПП', price: '$2350', killReward: '$300', headHelmet: '71 (2 пули)', chestArmor: '17 (6 пуль)', pen: '69%' },
  { name: 'PP-Bizon', cat: 'ПП', price: '$1400', killReward: '$600', headHelmet: '61 (2 пули)', chestArmor: '15 (7 пуль)', pen: '57.5%' },

  // Тяжёлое (Дробовики и пулемёты)
  { name: 'MAG-7', cat: 'Тяжёлое', price: '$1300', killReward: '$900', headHelmet: '240 (Ваншот в упор)', chestArmor: '60 (2 выстрела)', pen: '75%' },
  { name: 'XM1014', cat: 'Тяжёлое', price: '$2000', killReward: '$900', headHelmet: '192 (Ваншот в упор)', chestArmor: '48 (3 выстрела)', pen: '80%' },
  { name: 'Nova', cat: 'Тяжёлое', price: '$1050', killReward: '$900', headHelmet: '234 (Ваншот в упор)', chestArmor: '58 (2 выстрела)', pen: '50%' },
  { name: 'Sawed-Off', cat: 'Тяжёлое', price: '$1100', killReward: '$900', headHelmet: '256 (Ваншот в упор)', chestArmor: '64 (2 выстрела)', pen: '75%' },
  { name: 'Negev', cat: 'Тяжёлое', price: '$1700', killReward: '$300', headHelmet: '99 (2 пули)', chestArmor: '24 (5 пуль)', pen: '71%' },
  { name: 'M249', cat: 'Тяжёлое', price: '$5200', killReward: '$300', headHelmet: '102 (Ваншот)', chestArmor: '25 (4 пули)', pen: '80%' }
];
// Полная база актуальных полезных консольных команд CS2 (65 рабочих команд, 2026)
const CONSOLE_COMMANDS_DB = [
  // Интерфейс и HUD
  { cmd: 'cl_hud_telemetry_frametime_show 2', cat: 'Интерфейс', desc: 'Показывает актуальный FPS и время кадра в углу экрана' },
  { cmd: 'cl_hud_telemetry_ping_show 2', cat: 'Интерфейс', desc: 'Включает постоянное отображение пинга и потери пакетов' },
  { cmd: 'cl_hud_telemetry_net_misdelivery_show 2', cat: 'Интерфейс', desc: 'Показывает график потерь и джиттера пакетов сети' },
  { cmd: 'cl_hud_color 5', cat: 'Интерфейс', desc: 'Меняет цвет интерфейса HUD (от 0 до 11: голубой, зелёный, жёлтый и др.)' },
  { cmd: 'hud_scaling 0.85', cat: 'Интерфейс', desc: 'Изменяет общий масштаб элементов интерфейса (от 0.5 до 1.1)' },
  { cmd: 'cl_showloadout 1', cat: 'Интерфейс', desc: 'Всегда отображает иконки оружия и гранат в правом нижнем углу' },
  { cmd: 'cl_use_opens_buy_menu 0', cat: 'Интерфейс', desc: 'Запрещает открытие меню закупки на клавишу E (полезно при подборе оружия)' },
  { cmd: 'gameinstructor_enable 0', cat: 'Интерфейс', desc: 'Отключает всплывающие подсказки игрового инструктора' },
  { cmd: 'cl_drawhud 0', cat: 'Интерфейс', desc: 'Полностью скрывает весь интерфейс для красивых скриншотов (требует sv_cheats 1)' },
  { cmd: 'r_show_build_info false', cat: 'Интерфейс', desc: 'Убирает надпись с номером сборки CS2 в левом нижнем углу экрана' },
  { cmd: 'cl_radar_scale 0.45', cat: 'Интерфейс', desc: 'Устанавливает масштаб карты внутри радара (от 0.25 до 1.0)' },
  { cmd: 'cl_radar_always_centered 0', cat: 'Интерфейс', desc: 'Отключает центрирование радара по игроку, показывая всю карту целиком' },

  // Прицел и положение рук
  { cmd: 'switchhands', cat: 'Прицел и руки', desc: 'Переключает модель оружия между правой и левой рукой' },
  { cmd: 'cl_usenewbob false', cat: 'Прицел и руки', desc: 'Убирает лишнюю тряску и раскачивание оружия при беге' },
  { cmd: 'viewmodel_fov 68', cat: 'Прицел и руки', desc: 'Устанавливает максимальное поле зрения модели оружия (от 54 до 68)' },
  { cmd: 'viewmodel_offset_x 2.5', cat: 'Прицел и руки', desc: 'Сдвигает руки с оружием максимально вправо от центра экрана' },
  { cmd: 'viewmodel_offset_y 0', cat: 'Прицел и руки', desc: 'Регулирует вынос оружия вперёд или ближе к камере (от -2 до 2)' },
  { cmd: 'viewmodel_offset_z -1.5', cat: 'Прицел и руки', desc: 'Опускает модель оружия ниже, освобождая обзор снизу (от -2 до 2)' },
  { cmd: 'cl_crosshair_recoil 1', cat: 'Прицел и руки', desc: 'Включает следование прицела за отдачей оружия при зажиме' },
  { cmd: 'cl_crosshair_friendly_warning 1', cat: 'Прицел и руки', desc: 'Показывает предупреждающий значок при наведении на тиммейта' },
  { cmd: 'cl_sniper_delay_unscope 0', cat: 'Прицел и руки', desc: 'Убирает задержку выхода из прицела снайперской винтовки' },

  // Мышь и управление
  { cmd: 'sensitivity 1.25', cat: 'Мышь и управление', desc: 'Устанавливает чувствительность мыши в игре' },
  { cmd: 'zoom_sensitivity_ratio 1.0', cat: 'Мышь и управление', desc: 'Множитель чувствительности мыши в прицеле AWP / Scout / AUG' },
  { cmd: 'cl_input_enable_raw_keyboard 1', cat: 'Мышь и управление', desc: 'Включает прямой опрос клавиатуры без задержек ОС' },
  { cmd: 'bind "mwheeldown" "+jump"', cat: 'Мышь и управление', desc: 'Назначает прыжок на прокрутку колёсика мыши вниз' },
  { cmd: 'bind "mwheelup" "+jump"', cat: 'Мышь и управление', desc: 'Назначает прыжок на прокрутку колёсика мыши вверх' },
  { cmd: 'unbindall', cat: 'Мышь и управление', desc: 'Сбрасывает все привязки клавиш (использовать с осторожностью!)' },
  { cmd: 'key_listboundkeys', cat: 'Мышь и управление', desc: 'Выводит в консоль полный список всех назначенных клавиш' },

  // FPS и сеть
  { cmd: 'fps_max 0', cat: 'FPS и сеть', desc: 'Снимает ограничение максимального FPS во время матча' },
  { cmd: 'fps_max_ui 120', cat: 'FPS и сеть', desc: 'Ограничивает FPS в главном меню, чтобы видеокарта не грелась зря' },
  { cmd: 'engine_low_latency_sleep_after_client_tick true', cat: 'FPS и сеть', desc: 'Снижает задержку ввода (инпут-лаг) при обработке тиков' },
  { cmd: 'r_drawtracers_firstperson 0', cat: 'FPS и сеть', desc: 'Отключает трассеры пуль от первого лица для лучшей видимости и FPS' },
  { cmd: 'mm_dedicated_search_maxping 65', cat: 'FPS и сеть', desc: 'Задаёт максимальный допустимый пинг при поиске официальных серверов' },
  { cmd: 'rate 1000000', cat: 'FPS и сеть', desc: 'Устанавливает максимальную пропускную способность сетевого канала' },
  { cmd: 'cq_netgraph 1', cat: 'FPS и сеть', desc: 'Включает компактный индикатор стабильности соединения в углу экрана' },
  // Звук и голосовой чат
  { cmd: 'volume 0.5', cat: 'Звук и чат', desc: 'Устанавливает общую громкость игры (от 0.0 до 1.0)' },
  { cmd: 'voice_modenable 0', cat: 'Звук и чат', desc: 'Полностью отключает голосовой чат команды (1 — включить обратно)' },
  { cmd: 'snd_voipvolume 0.6', cat: 'Звук и чат', desc: 'Регулирует громкость голосов тиммейтов в голосовом чате' },
  { cmd: 'snd_mute_losefocus 0', cat: 'Звук и чат', desc: 'Оставляет звук игры включённым, когда окно CS2 свёрнуто (Alt+Tab)' },
  { cmd: 'snd_menumusic_volume 0', cat: 'Звук и чат', desc: 'Выключает фоновую музыку в главном меню игры' },
  { cmd: 'snd_tensecondwarning_volume 0.15', cat: 'Звук и чат', desc: 'Громкость сигнала за 10 секунд до взрыва бомбы C4' },
  { cmd: 'cl_mute_enemy_team 1', cat: 'Звук и чат', desc: 'Автоматически заглушает текстовый чат команды противника' },
  { cmd: 'ignoremsg', cat: 'Звук и чат', desc: 'Переключает фильтрацию сообщений чата (все / только команда / выкл)' },

  // Тренировка и гранаты
  { cmd: 'sv_cheats 1', cat: 'Тренировка', desc: 'Разрешает тренировочные и отладочные команды на локальном сервере' },
  { cmd: 'noclip', cat: 'Тренировка', desc: 'Включает режим полёта сквозь стены для быстрого перемещения по карте' },
  { cmd: 'sv_infinite_ammo 1', cat: 'Тренировка', desc: 'Бесконечные патроны и гранаты без перезарядки (2 — с перезарядкой)' },
  { cmd: 'sv_grenade_trajectory_prac_pipreview 1', cat: 'Тренировка', desc: 'Открывает окно камеры приземления гранаты при прицеливании' },
  { cmd: 'sv_grenade_trajectory_time_spectator 15', cat: 'Тренировка', desc: 'Показывает линию полёта брошенной гранаты в течение 15 секунд' },
  { cmd: 'sv_rethrow_last_grenade', cat: 'Тренировка', desc: 'Повторно бросает последнюю гранату с той же точки и траекторией' },
  { cmd: 'ent_fire smokegrenade_projectile kill; stopsound', cat: 'Тренировка', desc: 'Мгновенно рассеивает все активные дымовые завесы на карте' },
  { cmd: 'sv_showimpacts 1', cat: 'Тренировка', desc: 'Показывает цветные квадраты попаданий пуль на стенах и моделях' },
  { cmd: 'ammo_grenade_limit_total 5', cat: 'Тренировка', desc: 'Разрешает носить все 5 типов гранат одновременно в инвентаре' },
  { cmd: 'mp_buy_anywhere 1', cat: 'Тренировка', desc: 'Разрешает закупать оружие и гранаты в любой точке карты' },
  { cmd: 'give weapon_ak47', cat: 'Тренировка', desc: 'Выдаёт AK-47 (можно подставить awp, m4a1_silencer, deagle, smokegrenade)' },
  { cmd: 'god', cat: 'Тренировка', desc: 'Включает режим бессмертия на локальном тренировочном сервере' },

  // Боты, матч и система
  { cmd: 'mp_restartgame 1', cat: 'Боты и сервер', desc: 'Перезапускает текущий матч на сервере через 1 секунду' },
  { cmd: 'mp_warmup_end', cat: 'Боты и сервер', desc: 'Досрочно завершает разминку и начинает матч' },
  { cmd: 'mp_roundtime_defuse 60', cat: 'Боты и сервер', desc: 'Устанавливает длительность раунда 60 минут для спокойной тренировки' },
  { cmd: 'mp_freezetime 0', cat: 'Боты и сервер', desc: 'Убирает заморозку игроков в начале раунда' },
  { cmd: 'mp_maxmoney 60000; mp_startmoney 60000', cat: 'Боты и сервер', desc: 'Устанавливает максимальный и стартовый баланс $60 000' },
  { cmd: 'bot_kick', cat: 'Боты и сервер', desc: 'Удаляет всех ботов с сервера' },
  { cmd: 'bot_add_t', cat: 'Боты и сервер', desc: 'Добавляет бота за команду террористов (bot_add_ct — за спецназ)' },
  { cmd: 'bot_stop 1', cat: 'Боты и сервер', desc: 'Замораживает всех ботов на месте (0 — разрешить движение)' },
  { cmd: 'bot_place', cat: 'Боты и сервер', desc: 'Ставит бота ровно в ту точку, куда направлен ваш прицел' },
  { cmd: 'disconnect', cat: 'Боты и сервер', desc: 'Быстрый выход с текущего сервера в главное меню' },
  { cmd: 'quit', cat: 'Боты и сервер', desc: 'Мгновенное закрытие клиента Counter-Strike 2' }
];


// Таблица рейтингов Premier-режима CS2 (CSR)
const PREMIER_RANKS = [
  { range: '1 000 – 4 999', colorName: 'Серый', hex: '#94a3b8', desc: 'Начальный уровень калибровки и освоения базовых механик и карт.' },
  { range: '5 000 – 9 999', colorName: 'Светло-голубой', hex: '#38bdf8', desc: 'Базовое понимание экономики, знание основных позиций и первых раскидок.' },
  { range: '10 000 – 14 999', colorName: 'Синий', hex: '#3b82f6', desc: 'Уверенный средний уровень: стабильная стрельба, командные выходы и размен.' },
  { range: '15 000 – 19 999', colorName: 'Фиолетовый', hex: '#a855f7', desc: 'Высокий уровень: знание таймингов, глубокий пул гранат и чтение игры.' },
  { range: '20 000 – 24 999', colorName: 'Розовый', hex: '#ec4899', desc: 'Предтоповый сегмент: высокий уровень личного аима и командной координации.' },
  { range: '25 000 – 29 999', colorName: 'Красный', hex: '#ef4444', desc: 'Элита регионального ладдера, сопоставимая с высокими уровнями FACEIT.' },
  { range: '30 000+', colorName: 'Золотой', hex: '#f59e0b', desc: 'Высший ранг Premier-режима, где играют про-игроки и топ-стримеры.' }
];
// База основных позиций (Callouts) по активным картам CS2
const MAP_CALLOUTS_DB = {
  Mirage: [
    { spot: 'Окно (Window)', zone: 'Мид', desc: 'Главная позиция снайпера CT с видом на весь центр карты' },
    { spot: 'Коннектор (Connector)', zone: 'Мид / А', desc: 'Проход, соединяющий мид и плент A (через него часто выходят в сплит)' },
    { spot: 'Шорт / Кэт (Short / Catwalk)', zone: 'Мид / Б', desc: 'Путь от мида в сторону плента B через арки (Ladder Room)' },
    { spot: 'Яма / Тетрис (Palace / Tetris)', zone: 'Плент А', desc: 'Основные точки выхода атаки на плент А из ковров (Palace) и рампы' },
    { spot: 'Джангл / Лестница (Jungle / Stairs)', zone: 'Плент А', desc: 'Ключевые опорные позиции защиты между окном и плентом А' },
    { spot: 'Апартаменты / Кухня (Apps / Kitchen)', zone: 'Плент Б', desc: 'Выход атаки на B из тёмной и позиция ретейка CT со стороны рынка' }
  ],
  'Dust 2': [
    { spot: 'Длина / Яма (Long / Pit)', zone: 'Плент А', desc: 'Открытое пространство от дверей на лонг до плента А, требующее смока на старт' },
    { spot: 'Шорт / Зига (Short / Catwalk)', zone: 'Мид / А', desc: 'Подъём с мида по ступенькам на плент А (ключевая точка контроля центра)' },
    { spot: 'Икс-бокс (Xbox)', zone: 'Мид', desc: 'Ящик на центре карты, с которого закидывают смок в окно и запрыгивают на шорт' },
    { spot: 'Тёмная (Upper / Lower Tunnels)', zone: 'Плент Б', desc: 'Двухуровневый тоннель, ведущий атаку на плент B или в нижний мид' },
    { spot: 'Гудзик / Танцпол (Car / B Site)', zone: 'Плент Б', desc: 'Опорные укрытия защиты внутри плента B рядом с окном и дверьми' },
    { spot: 'Гусар (Goose)', zone: 'Плент А', desc: 'Дальний угол за плентом А с граффити гуся, удобный для послеплента' }
  ],
  Inferno: [
    { spot: 'Банан / Дрова (Banana / Logs)', zone: 'Плент Б', desc: 'Узкий подъём к пленту B, где в начале раунда идёт главная борьба за гранаты' },
    { spot: 'Кайт / Гробы (CT / Coffins)', zone: 'Плент Б', desc: 'Позиции защиты на B, которые атака обязана отрезать дымами перед выходом' },
    { spot: 'Ковры / Бойлер (Apartments / Boiler)', zone: 'Плент А', desc: 'Второй этаж перед плентом А и лестница выхода с мида' },
    { spot: 'Библиотека / Арка (Library / Arch)', zone: 'Плент А', desc: 'Два главных прохода со стороны базы CT на плент А' },
    { spot: 'Пески / Яма (Pit)', zone: 'Плент А', desc: 'Сильная позиция защиты под балконом ковров с отличным обзором плента' },
    { spot: 'Второй мид (Second Mid)', zone: 'Центр', desc: 'Обходной путь атаки от респавна T к бойлеру и коврам А' }
  ],
  Ancient: [
    { spot: 'Пончик (Donut)', zone: 'Мид / А', desc: 'Круглая комната, соединяющая центр карты с плентом А' },
    { spot: 'Храм (Temple)', zone: 'Плент А', desc: 'Задняя часть плента А со стороны базы спецназа' },
    { spot: 'Пещера / Ягуар (Cave / Cheetah)', zone: 'Мид / Б', desc: 'Проход с мида на плент B для быстрых сплит-атак' },
    { spot: 'Рампа / Тёмная (B Ramp / Dark)', zone: 'Плент Б', desc: 'Основной выход атаки на плент B и угол за колонной' },
    { spot: 'Красный (Red Room)', zone: 'Мид', desc: 'Позиция защиты на выходе с респавна CT на центр карты' }
  ],
  Anubis: [
    { spot: 'Вода / Канал (Water / Canal)', zone: 'Центр', desc: 'Нижний уровень карты под мостом, дающий выход на оба плента' },
    { spot: 'Коннектор / Е-бокс (Connector / E-Box)', zone: 'Вода / Б', desc: 'Тёмный коридор с воды прямо на плент B (требует постоянного контроля)' },
    { spot: 'Дворец / Двор (Palace / Street)', zone: 'Плент Б', desc: 'Главный широкий выход атаки на плент B' },
    { spot: 'Руины / Ковры (Ruins / Rugs)', zone: 'Плент А', desc: 'Позиции атаки при заходе на плент А со стороны мейна' },
    { spot: 'Камера / Дефолт (Camera / Heaven)', zone: 'Плент А', desc: 'Возвышенность защиты, контролирующая выход из мейна на А' }
  ],
  Nuke: [
    { spot: 'Улица / Красный (Outside / Red)', zone: 'Центр', desc: 'Открытая зона снаружи комплекса, требующая стены дымов для прохода в секрет' },
    { spot: 'Секрет (Secret)', zone: 'Нижний уровень', desc: 'Лестница с улицы прямо на нижний плент B' },
    { spot: 'Будка / Скрип (Hut / Squeaky)', zone: 'Плент А', desc: 'Два главных входа на верхний плент А из лобби' },
    { spot: 'Девятка (Heaven)', zone: 'Плент А', desc: 'Верхний мостик защиты с лучшим обзором всего плента А' },
    { spot: 'Вентиляция (Vents)', zone: 'А / Б', desc: 'Быстрый спуск с верхнего плента А на нижний плент B' }
  ],
  Train: [
    { spot: 'Зелень (Ivy)', zone: 'Плент А', desc: 'Длинный коридор слева от выхода на открытый плент А' },
    { spot: 'Мейн / Т-кон (T Main)', zone: 'Плент А', desc: 'Главный выход атаки из здания на плент А между вагонами' },
    { spot: 'Попдог / Лестница (Popdog / Ladder)', zone: 'Центр', desc: 'Узкий спуск по лестнице между лобби и поездами (ключевая точка контроля)' },
    { spot: 'Верх / Низ Б (Upper / Lower B)', zone: 'Плент Б', desc: 'Двухуровневый выход атаки на закрытый плент B' },
    { spot: 'Олд Бомб / Олива (Old Bomb / Olof)', zone: 'Плент А', desc: 'Дальние позиции защиты за поездами на пленте А' }
  ]
};
