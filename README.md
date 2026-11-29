<div align="center">

# 🎨 Design Master — Full

**Единая библиотека дизайн-скилов для ИИ-агентов: 13 лучших открытых коллекций,
≈270 уникальных скилов и один оркестратор, который ведёт агента от брифа до ревью.**

[![Skills](https://img.shields.io/badge/skills-~270%2F440-8A2BE2)](INDEX.md)
[![Sources](https://img.shields.io/badge/collections-13-blue)](#состав-библиотеки)
[![Size](https://img.shields.io/badge/size-~220%20MB-lightgrey)](#состав-библиотеки)
[![License](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0-yellow)](#лицензии)
[![Platforms](https://img.shields.io/badge/agents-Claude%20Code%20·%20Codex%20·%20Cursor%20·%20Windsurf%20·%20Copilot%20·%20Gemini%20·%20DSH-green)](#установка)

*English TL;DR: a curated library of the best open-source design skill collections
(Anthropic, Google, Emil Kowalski, taste-skill, impeccable, oil-ui, and more), kept
verbatim (~220 MB), plus one orchestrator `SKILL.md` that routes any web/UI design task
through them stage by stage — brief → art direction → design system → build → polish →
review — with conflict-resolution rules and ready-made skill bundles per task.*

</div>

---

## Зачем это нужно

ИИ-агенты одинаково рисуют «AI-мусор»: Inter везде, фиолетовые градиенты, карточки в
карточках. Лучшие практики дизайна уже написаны — но они разбросаны по десяткам
репозиториев с разной структурой, подходами и конфликтующими правилами, и агент физически
не может прочитать сотни мегабайт инструкций.

**Design Master — Full** решает это тремя слоями:

1. **Оригинальная библиотека** — 13 коллекций скилов, скопированных байт-в-байт, как есть:
   все SKILL.md, references, скрипты, ассеты, примеры и данные. Ничего не сокращено и не
   переписано.
2. **Оркестратор [`SKILL.md`](SKILL.md)** — единственная точка входа: объясняет агенту,
   как использовать библиотеку поэтапно, какой скил для какой задачи, в каком порядке
   читать, кто источник истины по значениям и как разрешать конфликты между школами.
3. **Опись [`INDEX.md`](INDEX.md)** — подробный разбор каждой коллекции + полный
   инвентарь всех скилов с описаниями из их frontmatter.

## Как это работает

Оркестратор превращает любую дизайн-задачу в маршрут по библиотеке:

```mermaid
flowchart LR
    A[Задача] --> B{Триаж}
    B -->|лендинг/сайт| C[Этапы 1-7]
    B -->|дэшборд/SaaS| C
    B -->|ревью/аудит| G[Ревью-движок]
    B -->|диаграмма| D[diagram-design]
    B -->|Figma → код| E[build-design]
    B -->|направления| F[oil-ui + variant]
    C --> C1[1. Понять]
    C1 --> C2[2. Арт-дирекшн]
    C2 --> C3[3. Система: токены + DESIGN.md]
    C3 --> C4[4. Копирайт]
    C4 --> C5[5. Сборка]
    C5 --> C6[6. Полировка: моушн, состояния]
    C6 --> G
    G --> H[Отчёт + анти-слоп контроль]
```

Ключевые правила оркестратора:

- **Прогрессивное чтение** — агент открывает только 1–3 первичных скила и references,
  на которые они сами ссылаются; никогда не читает библиотеку подряд.
- **Карта источников истины** — при конфликтах школ значения берутся из канона:
  моушн → `emil-skills`, WCAG-номера → `better-accessibility`, диаграммы →
  `diagram-design`, арт-дирекшн → `oil-ui` + `frontend-design`, каталоги стилей/палитр →
  `ui-ux-pro-max`, DESIGN.md → `create-design-md`.
- **Приоритеты**: бриф пользователя и `DESIGN.md` проекта → первичный скил режима →
  карта значений → обязательный анти-слоп контроль перед сдачей.
- **14 готовых сценариев-связок** — от «собери лендинг» до «3 разных направления,
  а не 3 оттенка одного»: для каждого — список скилов в порядке чтения.

## Состав библиотеки

**Итого: 13 коллекций · 440 SKILL.md (≈270 уникальных скилов) · 10 893 файла · ~220 МБ**
(снапшот ветки `main` каждого репозитория на 30.11.2026; зеркальные сборки под разные
инструменты в счёт уникальных не входят).

| # | Коллекция | Автор | Лицензия | Скилов | Объём | Ключевое содержание |
|---|---|---|---|---:|---:|---|
| 1 | [anthropics/skills](https://github.com/anthropics/skills) | Anthropic | Apache-2.0 | 20 | 11,5 МБ | `frontend-design` — первоисточник анти-дефолтной школы; `canvas-design` (со шрифтами), `brand-guidelines`, `theme-factory`, `web-artifacts-builder` |
| 2 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | NextLevelBuilder | MIT | 7 | 22,2 МБ | BM25-поиск по базам: 80 UI-стилей, 194 палитры, 74 пары шрифтов, 34 паттерна лендингов, 141 UX-правило, 194 индустриальных reasoning-правила, генератор дизайн-систем |
| 3 | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | 1 | 35,6 МБ | `design-taste-frontend` v2.5: сборка сайтов уровня figma.com/x.ai — kinds, deal палитр, скрипты проверки в headless Chrome и финиш-гейт |
| 4 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache-2.0 | 1 (47 плейбуков) | 92 МБ | v4.12: 24 команды (shape/critique/audit/polish/harden/animate/…), детектор AI-мусора (62 правила), PRODUCT.md/DESIGN.md, live-режим |
| 5 | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Cathryn Lavery | MIT | 1 | 32,1 МБ | Диаграммы без слопа: 52 типа, бюджеты, 6 правил коннекторов, импорт draw.io/Mermaid/Excalidraw, экспорт SVG/PNG/PDF, 115+ примеров |
| 6 | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT | 20 | 1,0 МБ | Канон моушна: `emil-design-eng` (точные значения), `animate`, `review-animations` (10 стандартов), `choreograph`, `apple-design` (физика), глоссарий |
| 7 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Google Labs | Apache-2.0 | 16 | 0,5 МБ | Скилы для Stitch MCP: generate-design, design-md, enhance-prompt, taste-design, shadcn-ui, stitch-loop |
| 8 | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | Dammyjay93 | MIT | 1+2 | 0,1 МБ | Craft для дэшбордов/SaaS: intent-first, иерархия через вес/пространство, команды `/design-review` и `/design-deslop` |
| 9 | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Jakub Krehel | MIT | 16 | 0,3 МБ | `better-colors/typography/layout/motion/accessibility/ui/writing` — точные значения везде + ревью-движок `better-interface` (13 блок-триггеров) |
| 10 | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | ibelick | MIT | 12 | 3,3 МБ | `baseline-ui` (анти-слоп базлайн), `create-design-md` (протокол DESIGN.md), `improve-ui` (evidence-гейт), 18 реальных DESIGN.md (Vercel, Clerk, Atlassian…) |
| 11 | [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills) | MC Dean | MIT | 111 | 0,8 МБ | 9 плагинов по циклу дизайна: ui-design, interaction-design (формы, состояния, Gestalt), design-systems, visual-critique (7 критик), research/ops |
| 12 | [wondelai/skills](https://github.com/wondelai/skills) | Wondel.ai | MIT** | 66 | 17,0 МБ | Скилы из бестселлеров: `top-design` (Awwwards-уровень + скоринг), `web-typography`, `refactoring-ui`, `ux-heuristics`, `microinteractions`, `design-everyday-things` |
| 13 | [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) | oil-oil | MIT | 2 | 3,5 МБ | Арт-дирекшн: teardown бенчмарков, tone-диалы, перевод мутных слов, direction-карта, difference check; feel-таблица пружин; ревью субагентом (контент ZH/EN) |

**Не включены в эту публичную поставку** (нет open-source лицензии — используйте их
отдельно из оригиналов, локально):

- [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide) — официальный
  workflow Figma Dev Mode MCP (design-to-code). Регулируется Figma Developer Terms.
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) —
  Web Interface Guidelines, react-best-practices. Правила WIG доступны в MIT-апстриме
  [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines).

Оркестратор полностью работает и без них: для Figma-задач используется
`jakub-skills/skills/build-design`, для ревью — связка `better-interface` +
`visual-critique` + `ux-heuristics`.

\** Скилы Wondel — парафраз книг (On Web Typography, Refactoring UI, Don't Make Me
Think и др.); книги и авторы указаны внутри каждого скила.

> 📋 **Полная опись** всех скилов — путями и описаниями — в [`INDEX.md`](INDEX.md).

## Установка

### Вариант 1 — целиком как один скил

Скопируйте папку `design-master-full` в каталог скилов агента. Агент прочитает
`SKILL.md`-оркестратор и дальше будет маршрутизировать сам.

| Агент | Куда копировать (проект) | Куда копировать (глобально) |
|---|---|---|
| Claude Code | `.claude/skills/design-master-full/` | `~/.claude/skills/design-master-full/` |
| Codex / Antigravity / универсально | `.agents/skills/design-master-full/` | `~/.agents/skills/design-master-full/` |
| Cursor | `.cursor/skills/design-master-full/` | — |
| Windsurf | `.windsurf/skills/design-master-full/` | — |
| GitHub Copilot | `.github/skills/design-master-full/` | `~/.copilot/skills/design-master-full/` |
| Gemini CLI | `.gemini/skills/design-master-full/` | `~/.gemini/config/skills/…` |
| DeepSeek Harness | `.dsh/skills/design-master-full/` | `~/.dsh/skills/design-master-full/` |

### Вариант 2 — точечно

Библиотека велика (~220 МБ), а для задачи обычно нужны 1–3 скила. Найдите нужный по
[`INDEX.md`](INDEX.md) и скопируйте только его папку (путь указан в описи). Например:

```bash
cp -r sources/jakub-skills/skills/better-interface  .claude/skills/better-interface
cp -r sources/taste-skill/skills/taste-skill       .claude/skills/design-taste-frontend
```

### Вариант 3 — гибрид

Держите библиотеку локально как справочник и указывайте агенту путь в промпте:

```text
Прочитай design-master-full/SKILL.md и собери лендинг для кофейни.
При сборке сверяйся с sources/taste-skill и sources/oil-ui.
```

### Штатные установщики авторов

Коллекции сохранены как есть, поэтому работают и родные установщики (они ставят хуки и
субагентов там, где это поддерживается): `npx impeccable install`, `npx skills add emilkowalski/skills`,
`npx skills add jakubkrehel/skills`, `npm i -g ui-ux-pro-max-cli && uipro init --ai claude` и т.п.
Команды для каждой коллекции собраны в [`INDEX.md`](INDEX.md).

## Использование

Скил срабатывает на любую дизайн-задачу. Примеры промптов:

| Промпт | Что сделает оркестратор |
|---|---|
| «Собери лендинг для кофейни по этому брифу» | Этапы 1–7: направление (oil-ui + frontend-design) → deal палитры (taste-skill, каталог) → копирайт → сборка → проверка в браузере → ревью-гейт |
| «Этот дэшборд выглядит как AI-мусор, почини» | design-deslop + baseline-ui + калибровка frontend-design + ban-лист oil-ui, затем ревью-гейт |
| «Покритикуй мой чекаут, только без правок» | Ревью-движок better-interface: линзы → visual-critique → impeccable critique → severity 0–4 |
| «Нарисуй архитектурную диаграмму нашей системы» | diagram-design: бюджеты, 6 правил коннекторов, render-and-look |
| «Перенеси дизайн из этой Figma-ссылки» | build-design: работа по ссылке на файл/скриншоту с токенами проекта, отчёт о fidelity |
| «Дай 3 разных направления, не 3 оттенка одного» | oil-ui direction-workflow + jakub variant + difference check (≤1 общий аспект из 4) |
| «Добавь анимации» | Канон emil-design-eng: таблица частоты → точные кривые/длительности → хореография → стандарты ревью |

## Требования

- **Базовый набор**: любой агент с поддержкой Agent Skills (папка + SKILL.md).
- **Опциональные инструменты внутри коллекций**: `taste-skill` — Node 22+ и
  Chrome/Edge/Chromium (проверка страниц); `ui-ux-pro-max` — Python 3 (stdlib only);
  `impeccable` — движок скачивается при первом запуске; `diagram-design` — Python для
  экспорта; Stitch-скилы — Stitch MCP-сервер.

## Компактная версия

Рядом существует **`design-master`** — сконденсированный слиток тех же источников: один
скил на 23 файла (~120 КБ), где конфликтующие школы уже разрешены и темы переписаны
единым голосом (в Releases этого репозитория приложен архив `design-master.zip`).
Используйте его, когда важна лёгкость контекста; полную версию — когда нужна
максимальная глубина, все инструменты и оригинальные формулировки.

## Структура репозитория

```
design-master-full/
├── SKILL.md             ← оркестратор: этапы, сценарии → связки, приоритеты, правила чтения
├── INDEX.md             ← опись: 13 коллекций и инвентарь всех скилов
├── README.md            ← этот файл
└── sources/             ← 13 оригинальных репозиториев, байт-в-байт
    ├── anthropics-skills/    ├── ibelick-ui-skills/
    ├── ui-ux-pro-max/        ├── designer-skills/
    ├── taste-skill/          ├── wondelai-skills/
    ├── impeccable/           ├── oil-ui/
    ├── diagram-design/       ├── stitch-skills/
    ├── emil-skills/          └── interface-design/
    └── jakub-skills/
```

Копия сделана из tarball-экспортов GitHub, поэтому внутри нет `.git`. В `wondelai-skills`
зеркальные папки `.claude/skills/...` — симлинки оригинала и в копии не развёрнуты;
всё содержимое доступно через `plugins/` и корневые папки. Обновление: перекачайте
tarball нужного источника и замените его папку.

## Лицензии

Содержимое `sources/` принадлежит авторам соответствующих коллекций и распространяется
на их условиях:

| Лицензия | Коллекции |
|---|---|
| MIT | ui-ux-pro-max · taste-skill · diagram-design · emil-skills · interface-design · jakub-skills · ibelick-ui-skills · designer-skills · wondelai-skills · oil-ui |
| Apache-2.0 | anthropics-skills · impeccable · stitch-skills |

Две коллекции без open-source лицензии (figma/mcp-server-guide, vercel-labs/agent-skills)
в эту публичную поставку **не включены** — используйте их напрямую из оригиналов
локально. Публикуя форк, проверяйте лицензии добавляемых коллекций.

Прочее: шрифты в `anthropics-skills/skills/canvas-design` — OFL (файлы `*-OFL.txt`),
иконки в `diagram-design` — Tabler (MIT) и Simple Icons (CC0); скилы Wondel ссылаются на
книги — тексты являются парафразом с указанием авторов; торговые марки (Figma, Vercel,
Apple, Google и т.д.) принадлежат их владельцам. В текстах wondelai сохранены
партнёрские ссылки Amazon — как в оригинале.

## Благодарности

Эта библиотека — компиляция. Всё merit принадлежит авторам оригиналов:

**Anthropic** (frontend-design, canvas-design и др.) · **NextLevelBuilder** (UI UX Pro Max) ·
**Leonxlnx** (taste-skill) · **Paul Bakaus** (impeccable) · **Cathryn Lavery / LittleMight**
(diagram-design) · **Emil Kowalski** (skills) · **Vercel Labs** (agent-skills,
Web Interface Guidelines) · **Google Labs** (stitch-skills) · **Dammyjay93**
(interface-design) · **Figma** (mcp-server-guide) · **Jakub Krehel** (skills) ·
**ibelick** (ui-skills) · **MC Dean / Owl-Listener** (designer-skills) · **Wondel.ai**
(skills) · **oil-oil** (oil-ui).

Ссылки на оригиналы — в таблице [«Состав библиотеки»](#состав-библиотеки); лучшая
благодарность авторам — звёзды их репозиториям.

## FAQ

<details>
<summary><b>Почему репозиторий такой большой?</b></summary>
Полная версия — это оригиналы целиком: скрипты проверок, базы данных (194 палитры,
74 пары шрифтов), примеры, шрифты, ассеты. Агент при этом читает килобайты, а не
мегабайты — маршрутизацию держит SKILL.md. Если размер критичен, ставьте точечно
(вариант 2) или возьмите компактный `design-master` из Releases.
</details>

<details>
<summary><b>Скилы конфликтуют между собой — чей прав риск?</b></summary>
Оркестратор фиксирует источник истины по каждому домену значений (моушн — Emil,
WCAG — better-accessibility и т.д.) и порядок приоритетов: бриф → DESIGN.md проекта →
первичный скил режима. См. раздел 3 SKILL.md.
</details>

<details>
<summary><b>Работает ли это с агентом X?</b></summary>
Если агент умеет читать файлы по пути и поддерживает формат Agent Skills (папка +
SKILL.md с frontmatter) — да. Проверено по документации: Claude Code, Codex, Cursor,
Windsurf, GitHub Copilot, Gemini CLI, OpenCode, DeepSeek Harness и др.
</details>

<details>
<summary><b>Можно ли добавить свою коллекцию скилов?</b></summary>
Да: положите папку в <code>sources/</code>, добавьте строку в таблицу «Состав» и секцию
в <code>INDEX.md</code>, при необходимости — маршрут в SKILL.md (§4/§5).
</details>

<details>
<summary><b>Где Figma- и Vercel-коллекции?</b></summary>
Они не включены в публичную поставку из-за отсутствия лицензии. Установите их отдельно
локально: <code>npx skills add vercel-labs/agent-skills</code> и клон
<code>github.com/figma/mcp-server-guide</code> — после этого маршруты оркестратора для
них оживут (см. «Не включены в эту публичную поставку»).
</details>

<details>
<summary><b>Как обновить коллекцию?</b></summary>
Скачайте свежий tarball (<code>https://github.com/&lt;owner&gt;/&lt;repo&gt;/archive/refs/heads/main.tar.gz</code>),
распакуйте с заменой папки <code>sources/&lt;имя&gt;/</code> и обновите дату снапшота в README.
</details>
