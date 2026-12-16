# PROJECT_RULES.md — Единый стандарт сборки проекта CS2TAP.RU (Актуализация: 16.12.2026)

## 1. Общая структура и архитектура данных
- **Домен:** `https://cs2tap.ru` (хостинг: GitHub Pages, чистые URL без `.html` в ссылках).
- **Стек:** Статический HTML5 + Tailwind CSS (`https://cdn.tailwindcss.com`) + Vanilla JS + Retina HTML5 Canvas.
- **Файловая структура проекта (`E:\CS2TAP\`):**
  - `index.html` — главная страница (хаб инструментов, быстрый поиск игроков, перелинковка).
  - `crosshair.html` — интерактивный генератор прицелов CS2 (включает режим `cursor-none` при наведении на карту, тумблеры `T-стиль` и `Follow Recoil` со всплывающей подсказкой `?`).
  - `players.html` — каталог про-игроков и стримеров с фильтрами и поиском.
  - `donk.html`, `m0nesy.html`, `strogo.html` — индивидуальные SEO-страницы игроков (план расширения: `s1mple.html`, `ct0m.html`, `zywoo.html`, `niko.html`).
  - `binds.html`, `fps.html`, `tools.html`, `guides.html` — инструментальные и обучающие разделы.
  - `game.html` + `game-core.js` + `game-arena.js` — игровой раздел **CS2TAP Arena (`CS2: Tactical Clash 1v1`)** в стиле Clash Royale / Brawl Stars.
  - `players-db.js` и `data.js` — единая база настроек про-игроков и оружия.
  - `sitemap.xml` и `robots.txt` — карта сайта и директивы индексации.
- **Правило подключения баз данных:**
  - Все данные про-игроков и стримеров (ник, `ruName`, команда, роль, `pageUrl`, аватар `img/players/<id>.webp`, DPI, сенса, eDPI, разрешение, параметры запуска, настройки прицела `crosshair` и девайсы `gear`) хранятся **исключительно в `players-db.js`** (`PLAYERS_DB`).
  - На страницах `crosshair.html`, `tools.html`, `players.html` скрипт `players-db.js` подключается **строго ПЕРЕД `data.js`**.
- **Язык и тема:** `<html lang="ru" class="dark">`.

## 2. Обязательные теги в `<head>` (на каждой странице)
1. **SEO, Open Graph и каноникал:**
   - `<title>...</title>` (ключевые слова на русском + ник на английском + `| CS2TAP`).
   - `<meta name="description" content="..." />` (140–160 символов).
   - `<link rel="canonical" href="https://cs2tap.ru/<slug>" />` (без `.html`).
   - `<meta property="og:site_name" content="CS2TAP" />` + `og:title`, `og:description`, `og:type`, `og:url`.
2. **Иконки (строго 4 тега):**
   ```html
   <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon.png" />
   <link rel="shortcut icon" href="/img/favicon.png" />
   <link rel="icon" type="image/png" sizes="192x192" href="/favicon2.png" />
   <link rel="apple-touch-icon" sizes="192x192" href="/favicon2.png" />
   ```
3. **Скрипты и шрифты:**
   - Tailwind CSS: `https://cdn.tailwindcss.com`
   - Иконки Lucide: `https://unpkg.com/lucide@latest/dist/umd/lucide.min.js`
   - Шрифты Google Fonts: `https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@600;800&display=swap`
   - Конфиг Tailwind: `fontFamily: { sans: ['Manrope', 'sans-serif'], display: ['Unbounded', 'sans-serif'] }`.
4. **Аналитика (Яндекс Метрика ID `115060324`):**
   - Полный рабочий код счётчика (`https://mc.yandex.ru/metrika/tag.js?id=115060324` и `https://mc.yandex.ru/watch/115060324` в `<noscript>`) перед `</head>`.

## 3. Дизайн-система, сетка и CSS-классы
- **Фон страницы (`body`):**
  - Цвет `#06080d`, текст `#f1f5f9`.
  - Трёхточечный радиальный градиент (`rgba(245, 158, 11, 0.26)`, `rgba(56, 189, 248, 0.08)`, `rgba(245, 158, 11, 0.10)`) + тактическая сетка `44px 44px` с плавной анимацией `gridDrift 28s linear infinite`.
  - **Защита от бага на iOS / при зуме:** в `@media (max-width: 768px)` обязательно фиксировать `background-size: 100% 100%, 100% 100%, 100% 100%, 44px 44px, 44px 44px !important;` и `background-attachment: scroll !important;` с прозрачностью линий `rgba(255, 255, 255, 0.08)`.
- **Карточки и кнопки (использовать ТОЛЬКО эти классы):**
  - `.card` — стеклянный контейнер с тёмным градиентом и золотой верхней подсветкой `rgba(251, 191, 36, 0.48)` (**НЕ использовать** `glass-card`).
  - `.card-lift` — плавный подъём карточки вверх (`translateY(-4px)`).
  - `.btn-shimmer` — золотая акцентная кнопка (`bg-amber-500 hover:bg-amber-400 text-black font-bold`).
  - `.cs-check`, `.cs-select`, `.cs-scroll`, `.no-scrollbar`.
- **Графика и аватары:**
  - Аватары игроков: `.webp` в `img/players/<id>.webp` (`300×300 px`). В карточках на `/players` использовать `w-20 h-20 rounded-2xl` с `object-cover object-top` и fallback-инициалами на `onerror`.

## 4. Единая шапка (`<header>`) и подвал (`<footer>`)
- **Шапка:** `border-b border-amber-500/20 bg-[#070910]/85 backdrop-blur-xl sticky top-0 z-50`.
  - Внутренний контейнер: `max-w-7xl mx-auto px-4 py-3` (расширен для аккуратного размещения 8 пунктов меню в одну строку на ПК и горизонтального скролла на мобильных).
  - **8 пунктов навигации:** `/` (Главная), `crosshair` (Прицелы), `players` (Про-игроки), `binds` (Бинды), `fps` (FPS Boost), `tools` (Инструменты), `guides` (Гайды), `game` (Игры и тесты).
- **Подвал:** `border-t border-amber-500/15 bg-[#090b10]/90 py-8 mt-14` с копирайтом `© 2026 CS2TAP.RU` и ссылками разделов.

## 5. Архитектура игрового модуля (`game.html`, `game-core.js`, `game-arena.js`)
- **Профили `CS2TAP ID` (`game-core.js`):**
  - У каждого игрока генерируется уникальный ID `TAP-XXXX`, хранящий никнейм, рейтинг `CSR`, монеты `$`, статистику побед/поражений, колоду из 8 карт, уровни прокачки (`cardsLevel`) и список друзей (`friends`).
  - Секретные коды разработчика: `PANICHKA` → `TAP-0000` (`+100 000 $`), `PANICHKA2` → `TAP-1111` (`+100 000 $`).
  - Авто-слияние прогресса `mergeProfiles()` при синхронизации с облаком гарантирует сохранность нафармленных монет и уровней.
- **Облачный бэкенд Appwrite Cloud (REST API без сторонних SDK):**
  - Endpoint: `https://fra.cloud.appwrite.io/v1` | Project ID: `6b215b98001eea4af46b` | Database ID: `arena_db`.
  - Таблицы (Collections): `profiles`, `invites`, `rooms` (права `Any`: `Create`, `Read`, `Update`, `Delete`; платформы Web: `cs2tap.ru` и `127.0.0.1`).
  - **Важные правила сетевой синхронизации (исправленные баги):**
    - Для дуэлей 1×1 используется чистый `POST` + `GET` + `DELETE` (каждый ход пишется отдельным документом `mv_<key>` и удаляется соперником сразу после чтения — исключает перезапись и дубли юнитов).
    - Входящие приглашения (`invites`) проверяются **только в лобби** (`!ArenaGame.active && !this.roomId`) и отображаются внутриигровым баннером `#incoming-invite-banner` (без системных `alert`/`confirm`).
    - Хост (`isHost = true`) каждые ~2.1 сек отправляет пульс синхронизации таймера (`t`) и HP всех 6 башен (`tw`), а при завершении боя или выходе в лобби отправляет статус (`host_won` / `guest_won`).
- **Боевая механика и слоты текстур (`game-arena.js`):**
  - Вертикальная Retina Canvas-арена (`max-w-[460px]` по центру на ПК и `100dvh` в Fullscreen на мобильных с `touch-action: manipulation` и `overscroll-behavior: none`).
  - 6 башен: малые пленты `A` и `B` (`3200 HP`) и Главные Базы (`5500 HP`). Приоритет атаки бойцов — сначала живая малая башня фланга, затем Главная База.
  - Красная запретная зона высадки сдвигается вперёд (`y = 0.26`) на фланге после сноса вражеской башни плента.
  - Смок (`smoke`, `6.5 сек`) режет входящий урон по союзникам на `50%`; Молотов (`molotov`) наносит мгновенный урон и 2 тика горения по `-80`.
  - Все визуальные элементы завязаны на словарь `ArenaAssets.skins` (`img/game/arena-bg.webp`, `river.webp`, `bridge.webp`, `tower-my.webp`, `tower-en.webp`, `base-my.webp`, `base-en.webp`, `flash.webp`, `molotov.webp`, `he.webp`, `smoke.webp`) — при добавлении картинок в папку `img/game/` движок подменяет векторную отрисовку автоматически.

## 6. Планы развития проекта и правила правки кода в чате
- **Ближайшие задачи (Roadmap):**
1. Добавить 8-ю вкладку `game` («Игры и тесты») в `<nav>` остальных страниц сайта (`index.html`, `crosshair.html`, `players.html`, `binds.html`, `fps.html`, `tools.html`, `guides.html`, страницы игроков) и добавить `<url><loc>https://cs2tap.ru/game</loc></url>` в `sitemap.xml`.
2. Добавить новые SEO-страницы про-игроков (`s1mple.html`, `ct0m.html`, `zywoo.html`, `niko.html`) по шаблону `strogo.html` с микроразметкой `FAQPage` и скачиванием `.cfg`.
3. Расширить игровой раздел `game.html`: добавить квиз *«Угадай про-игрока по прицелу и DPI»*, генератор карточки профиля и глобальный Топ-100 игроков по рейтингу `CSR` из таблицы `profiles` в Appwrite.
4. Подключить белую монетизацию (РСЯ + реферальные ссылки на девайсы с `rel="nofollow sponsored"`) при достижении 150–300+ уников/сутки.
- **Строгие правила выдачи правок в чате:**
  - Никогда не сокращать и не переписывать целиком уже работающие файлы — выдавать только точечные вставки с точным указанием строк («Найти → Заменить на»).
  - Крупные блоки кода разбивать на части до 150–180 строк.
  - Длинные URL в примерах кода писать с экранированием (`:`, `/`, `.`), чтобы парсер чата не обрезал поддомены и пути.
