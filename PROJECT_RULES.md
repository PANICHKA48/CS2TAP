# PROJECT_RULES.md — Единый стандарт сборки проекта CS2TAP.RU

## 1. Общая структура и архитектура данных
- **Домен:** `https://cs2tap.ru` (хостинг: GitHub Pages, чистые URL без `.html` в ссылках).
- **Стек:** Статический HTML5 + Tailwind CSS (`https://tailwindcss.com`) + Vanilla JS.
- **Единая база данных игроков (`players-db.js`):**
  - Все данные про-игроков и стримеров (ник, русское имя `ruName`, команда, роль, `pageUrl`, аватар `img/players/<id>.webp`, DPI, сенса, eDPI, разрешение, параметры запуска, настройки прицела `crosshair` и девайсы `gear`) хранятся **исключительно в `players-db.js`** (`PLAYERS_DB`).
  - На страницах `crosshair.html`, `tools.html`, `players.html` (и других страницах с `data.js`) скрипт `players-db.js` подключается **строго ПЕРЕД `data.js`**.
  - При смене прицела или сенсы игрока правка вносится только в `players-db.js` — сайт обновляет данные во всех разделах автоматически.
- **Язык и тема:** `<html lang="ru" class="dark">`.

## 2. Обязательные теги в `<head>` (на каждой странице)
1. **SEO, Open Graph и каноникал:**
   - `<title>...</title>` (ключевые слова на русском + ник на английском + `| CS2TAP`).
   - `<meta name="description" content="..." />` (140–160 символов).
   - `<link rel="canonical" href="https://cs2tap.ru" />` (без `.html`).
   - `<meta property="og:site_name" content="CS2TAP" />` + `og:title`, `og:description`, `og:type`, `og:url`.
2. **Иконки (строго 4 тега — отдельные для вкладок и поиска):**
   ```html
   <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon.png" />
   <link rel="shortcut icon" href="/img/favicon.png" />
   <link rel="icon" type="image/png" sizes="192x192" href="/favicon2.png" />
   <link rel="apple-touch-icon" sizes="192x192" href="/favicon2.png" />
   ```
3. **Скрипты и шрифты:**
   - Tailwind CSS: `https://tailwindcss.com`
   - Иконки: `https://unpkg.com`
   - Шрифты Google Fonts: `Manrope` (400, 500, 600, 700) и `Unbounded` (600, 800).
   - Конфиг Tailwind: `fontFamily: { sans: ['Manrope', 'sans-serif'], display: ['Unbounded', 'sans-serif'] }`.
4. **Аналитика (Яндекс Метрика ID `115060324`):**
   - Полный рабочий код счётчика (`https://yandex.ru` и `https://yandex.ru` в `<noscript>`) перед `</head>`.

## 3. Дизайн-система, сетка и CSS-классы
- **Фон страницы (`body`):**
  - Цвет `#06080d`, текст `#f1f5f9`.
  - Трёхточечный радиальный градиент (золотой сверху `rgba(245, 158, 11, 0.26)`, голубой слева `rgba(56, 189, 248, 0.08)`, золотой снизу `rgba(245, 158, 11, 0.10)`) + тактическая сетка `44px 44px` с плавной анимацией `gridDrift 28s linear infinite`.
  - **Защита от бага на iOS / при зуме:** в `@media (max-width: 768px)` обязательно фиксировать `background-size: 100% 100%, 100% 100%, 100% 100%, 44px 44px, 44px 44px !important;` и `background-attachment: scroll !important;` с прозрачностью линий `rgba(255, 255, 255, 0.08)`.
- **Карточки (использовать ТОЛЬКО эти классы):**
  - `.card` — основной стеклянный контейнер с тёмным градиентом и золотой верхней подсветкой `rgba(251, 191, 36, 0.48)` (**НЕ использовать** `glass-card`).
  - `.card-lift` — плавный подъём карточки вверх (`translateY(-4px)`) при наведении.
- **Кнопки и элементы управления:**
  - `.btn-shimmer` — золотая кнопка (`bg-amber-500 hover:bg-amber-400 text-black font-bold`) со световым бликом при наведении.
  - `.neon-glow` — мягкое золотое свечение.
  - `.cs-check`, `.cs-select`, `.cs-scroll`, `.no-scrollbar`.
- **Графика и аватары игроков:**
  - Формат изображений игроков: **`.webp`** в папке `img/players/` (например, `img/players/donk.webp`), размер `300×300 px`, фон — тёмно-синий/графитовый градиент с мягким золотым свечением от центра.
  - В карточках на `/players` использовать размер `w-20 h-20 rounded-2xl` с `object-cover object-top` и fallback-инициалами на `onerror`.

## 4. Единая шапка (`<header>`) и подвал (`<footer>`)
- **Шапка:** `border-b border-amber-500/20 bg-[#070910]/85 backdrop-blur-xl sticky top-0 z-50`.
  - Слева: фирменный SVG-логотип с прицелом + надпись `CS2` (белый) `TAP` (`text-amber-400`) + бейдж `RU` + подпись `CYBER TOOLKIT`.
  - Справа: навигационная панель `<nav class="flex items-center gap-1 w-full sm:w-auto overflow-x-auto no-scrollbar whitespace-nowrap ...">` со всеми **7 ссылками**: `/` (Главная), `crosshair` (Прицелы), `players` (Про-игроки), `binds` (Бинды и Конфиг), `fps` (Оптимизация FPS), `tools` (Инструменты), `guides` (Гайды).
- **Подвал:** `border-t border-amber-500/15 bg-[#090b10]/90 py-8 mt-14` с копирайтом `© 2026 CS2TAP.RU` и всеми 6 ссылками разделов (`crosshair`, `players`, `binds`, `fps`, `tools`, `guides`).

## 5. Правила SEO, актуальности данных и монетизации
- **Прицелы и коды импорта:**
  - Поскольку Valve периодически меняет формат кодов импорта `CSGO-...`, приоритет отдавать **рабочим консольным командам `cl_crosshair...`** (коды импорта указывать только если они актуальны и проверены под текущий патч 2026).
- **Посадочные страницы про-игроков и стримеров (`/donk`, `/m0nesy`, `/strogo`, `/s1mple` и др.):**
  - В `<title>` и первый абзац обязательно добавлять кириллическое написание ника (например: *«прицел донка»*, *«прицел монеси»*, *«прицел строго кс2»*).
  - Включать JSON-LD микроразметку `FAQPage` (Schema.org) с 3 вопросами-ответами, дублирующими видимый блок FAQ.
  - Делать кнопку скачивания готового `.cfg` файла игрока прямо в браузере.
  - Блок с девайсами оформлять через `.card` и `.card-lift` (без внешних заглушек `ya.cc`, пока не подключены реальные реферальные ссылки с `rel="nofollow sponsored"`).
  - После создания новой страницы добавлять её `<url>` в `sitemap.xml` (с актуальной `lastmod` и `priority` `0.7` для игрока / `0.8` для обзорного раздела) и прописывать `pageUrl` в `players-db.js`.

## 6. Правила генерации кода в чате
- Крупные HTML-файлы разбивать на логические части (до 150–180 строк в одном сообщении) и использовать блочные теги `<div>` для внутренних секций, чтобы парсер чата не обрывал разметку.
