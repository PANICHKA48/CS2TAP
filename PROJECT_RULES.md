# PROJECT_RULES.md — Единый стандарт сборки проекта CS2TAP.RU

## 1. Общая структура и стек
- **Домен:** `https://cs2tap.ru` (хостинг: GitHub Pages, чистые URL без `.html` в ссылках).
- **Стек:** Статический HTML5 + Tailwind CSS (CDN) + Vanilla JS (`data.js`, `app.js` для основных вкладок; автономный `<script>` для посадочных страниц игроков).
- **Язык и тема:** `<html lang="ru" class="dark">`.

## 2. Обязательные теги в `<head>` (на каждой странице)
1. **SEO и каноникал:**
   - `<title>...</title>` (включать ключевые слова на русском и английском + `| CS2TAP`).
   - `<meta name="description" content="..." />` (140–160 символов).
   - `<link rel="canonical" href="https://cs2tap.ru" />` (без `.html`).
   - `<meta property="og:site_name" content="CS2TAP" />`.
2. **Иконки (строго 4 тега):**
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
4. **Аналитика (Яндекс Метрика):**
   - Код счётчика **ID `115060324`** перед закрывающим `</head>`.

## 3. Дизайн-система и CSS-классы (из оригинала проекта)
- **Фон страницы (`body`):**
  - Цвет `#06080d`, текст `#f1f5f9`.
  - Трёхточечный радиальный градиент (золотой сверху `rgba(245, 158, 11, 0.26)`, голубой слева `rgba(56, 189, 248, 0.08)`, золотой снизу `rgba(245, 158, 11, 0.10)`) + тактическая сетка `44px 44px` с плавной анимацией `gridDrift 28s linear infinite`.
  - Для экранов `@media (max-width: 768px)` сетка приглушается до `rgba(255, 255, 255, 0.06)`, чтобы не слепить на OLED-экранах.
- **Карточки (использовать ТОЛЬКО эти классы):**
  - `.card` — основной стеклянный контейнер с тёмным градиентом и золотой верхней подсветкой `rgba(251, 191, 36, 0.48)` (**НЕ использовать** `glass-card`).
  - `.card-lift` — плавный подъём карточки вверх (`translateY(-4px)`) при наведении.
- **Кнопки и элементы управления:**
  - `.btn-shimmer` — золотая кнопка (`bg-amber-500 hover:bg-amber-400 text-black font-bold`) со световым бликом при наведении.
  - `.neon-glow` — мягкое золотое свечение.
  - `.cs-check` — кастомный киберспортивный чекбокс.
  - `.cs-select` — кастомный выпадающий список.
  - `.cs-scroll` — тонкий золотой скроллбар.
  - `.no-scrollbar` — скрытие полосы прокрутки в горизонтальном меню на мобильных.

## 4. Единая шапка (`<header>`) и подвал (`<footer>`)
- **Шапка:** `border-b border-amber-500/20 bg-[#070910]/85 backdrop-blur-xl sticky top-0 z-50`.
  - Слева: фирменный SVG-логотип с прицелом + надпись `CS2` (белый) `TAP` (`text-amber-400`) + бейдж `RU` + подпись `CYBER TOOLKIT`.
  - Справа: навигационная панель `<nav class="flex items-center gap-1 w-full sm:w-auto overflow-x-auto no-scrollbar whitespace-nowrap ...">` со ссылками: `/` (Главная), `crosshair` (Прицелы), `binds` (Бинды и Конфиг), `fps` (Оптимизация FPS), `tools` (Инструменты), `guides` (Гайды).
- **Подвал:** `border-t border-amber-500/15 bg-[#090b10]/90 py-8 mt-14` с копирайтом `© 2026 CS2TAP.RU` и 5 ссылками разделов.

## 5. Правила SEO и монетизации для новых страниц
- **Посадочные страницы про-игроков (`/donk`, `/m0nesy`, `/s1mple` и др.):**
  - В `<title>` и первый абзац добавлять кириллическое написание ника (например: *«прицел донка»*, *«прицел монеси»*).
  - Обязательно включать JSON-LD микроразметку `FAQPage` (Schema.org) с 3 вопросами-ответами.
  - Делать кнопку скачивания готового `.cfg` файла игрока прямо в браузере.
  - Блок с девайсами игрока оформлять через `.card` и `.card-lift`, а внешние ссылки закрывать атрибутом `rel="nofollow sponsored"`.
  - После создания каждой новой страницы добавлять её `<url>` в `sitemap.xml` и делать перелинковку со страниц `crosshair.html` и `tools.html`.
