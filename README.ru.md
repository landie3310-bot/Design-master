<div align="center">

# 🎨 Design Master — Full

[English](README.md) · **Русский**

**Единая библиотека дизайн-скилов для ИИ-агентов: 33 открытых коллекций,
320 отобранных скилов и компактный оркестратор, который ведёт агента от брифа до ревью.**

[![Version](https://img.shields.io/badge/version-v3.2.0-8A2BE2)](SKILL.md)
[![GitHub Stars](https://img.shields.io/github/stars/landie3310-bot/Design-master?style=social)](https://github.com/landie3310-bot/Design-master/stargazers)
[![Skills](https://img.shields.io/badge/skills-320%20SKILL.md-8A2BE2)](INDEX.md)
[![Sources](https://img.shields.io/badge/collections-33-blue)](#состав-библиотеки)
[![Size](https://img.shields.io/badge/size-~84%20MB-lightgrey)](#состав-библиотеки)
[![License](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0%20%2F%20CC--BY--4.0-yellow)](LICENSE)
[![Agents](https://img.shields.io/badge/agents-Claude%20Code%20·%20Codex%20·%20Cursor%20·%20Windsurf%20·%20Copilot%20·%20Gemini%20·%20DSH-green)](#установка)

*English TL;DR: a curated library of 33 open-source design skill collections (Anthropic,
Google, Emil Kowalski, LottieFiles, taste-skill, impeccable, oil-ui, Apple HIG /
Material 3 packs, data-viz packs and more), pruned of non-skill bloat (~84 MB, 320 skills),
plus a lean orchestrator (`SKILL.md` + lazy `orchestrator/` modules + `graph.json`) that
routes any web/UI design task stage by stage — brief → art direction → design system →
build → polish → review — with canonical conflict-resolution rules. Pin table:
`SOURCES.lock.md`.*

</div>

---

## Design Master 3.2

Планировщик учитывает распространённые отрицания на русском и английском. «Лендинг без 3D и анимаций» выбирает R1. «Лендинг с GSAP, Three.js и Lighthouse» сохраняет все четыре маршрута — R1, R32, R14 и R34.

Добавлены [снимки через Playwright, проверка файлов и слепое A/B-сравнение](docs/verification.md). Для 33 коллекций [зафиксированы полные SHA](SOURCES.lock.md). Для съёмки нужны Playwright и Chromium. Проверки вручную отмечаются отдельно.

## Экономия контекста в 3.1

Используйте `focus` для короткого плана и `read` для нужного раздела. На 68 исходных брифах объём стартовых инструкций и ответа планировщика снизился в среднем с 4 623 до 1 072 токенов. Это экономия около 77% на этапе выбора маршрута. Расход на код, изображения и дальнейшую работу зависит от задачи.

```sh
node scripts/dm.mjs focus "Лендинг с Three.js, GSAP и ScrollTrigger"
node scripts/dm.mjs read gsap-scrolltrigger
node scripts/dm.mjs read gsap-scrolltrigger 14
node scripts/dm.mjs focus "Улучши скорость загрузки сайта"
```

Добавлены 8 навыков GSAP, 13 по Three.js и 2 по производительности. Маршрут R34 отвечает за Core Web Vitals. Команда `report` разбирает готовые отчёты axe и Lighthouse. Если клиент индексирует все вложенные навыки, можно [зарегистрировать только один входной файл](docs/context.md#one-visible-skill), оставив библиотеку вне каталога навыков.

[Методика замера и примеры](docs/context.md)

## Изменения в 3.0

Теперь доступно **34 маршрута**. Новые сценарии охватывают формы, корзину, поиск, онбординг, чат, навигацию, адаптивную вёрстку, локализацию, таблицы, лонгриды, интерактивные 3D-сцены и сравнение скриншотов.

В папке проекта с Node.js 22 или новее можно выполнить команды без установки пакетов.

```sh
node scripts/dm.mjs plan "Лендинг с 3D и GSAP"
node scripts/dm.mjs plan "Дашборд с графиками" --maturity ds-present
node scripts/dm.mjs contrast "#777" "#fff"
node scripts/dm.mjs tokens examples/themes.json
node scripts/dm.mjs review examples/review.json
```

Первый запрос даёт R1 + R32 + R14, второй даёт R2 + R8. Планировщик ищет ключевые слова и показывает файлы, этапы и проверки. Маршрут можно задать вручную через `--route R2+R8`. Команда review проверяет заполненный отчёт. В примере данные условные.

Для сравнения двух кадров откройте локально [compare.html](tools/compare.html) рядом с pixel-diff.js. Инструмент выделяет изменения и сохраняет PNG. Скрипт [probe.js](scripts/probe.js) помогает найти проблемы в открытом интерфейсе.

[Все 100 изменений](docs/changes-v3.md) · [Команды и примеры](docs/toolkit.md) · [Арт-дирекшн и 3D](orchestrator/field-guide.md)

## Быстрый старт

Установка одной командой (skills-CLI):

```bash
npx skills add landie3310-bot/Design-master
```

Или скопируйте папку репозитория в каталог скилов агента —
[таблица путей](#установка) для Claude Code / Codex / Cursor / DSH и других.

**Промпт, с которого всё начинается** (скопируйте и подставьте свой продукт):

```text
Прочитай SKILL.md.
Задача: собери лендинг для [продукт]. Бриф: [2–5 строк].
Иди по стадиям 1→7: Понять → Арт-дирекшн → Токены/DESIGN.md → Копирайт → Сборка → Моушн → Ревью.
Не читай библиотеку подряд — только маршруты из §5 и то, на что они ссылаются.
Перед сдачей прогони anti-slop (§3.2) и ревью-гейт (Stage 7). Отчёт — по §6.
```

Оркестратор сам выберет, какие из 33 коллекций открыть (обычно 1–3 скила на задачу).

**Lite-режим** — если контекст агента ограничен, добавьте в промпт «работай в Lite
mode»: оркестратор + ровно пять коллекций — `frontend-design` (Anthropic),
`taste-skill`, `emil-skills`, `better-interface` (jakub), `baseline-ui` (ibelick).
Все маршруты деградируют до этой связки, отчёт это помечает.

**Профили** — точечная установка нескольких коллекций вместо всей библиотеки:

| Профиль | Скопировать из `sources/` | Маршруты |
|---|---|---|
| `web` | taste-skill, oil-ui, jakub-skills, ibelick-ui-skills, unslop, world-class-web-design-os | R1, R4, R7, R19 |
| `product` | interface-design, dashboard-design-skill, designer-skills, ibelick-ui-skills, jakub-skills | R2, R3, R12 |
| `dataviz` | data-visualization-skill, karthik-dataviz, dataviz-design-skill, dashboard-design-skill | R8 |
| `motion` | emil-skills, motion-design-skill, design-motion-principles, oil-ui | R14, R20 |
| `native` | platform-design-skills, hig-agent-skills, material-design-3, emil-skills | R9, R10 |
| `tokens` | design-tokens-skill, design-system-skills, jakub-skills, ibelick-ui-skills | R11, R13 |

**Хорошие и плохие промпты:**

| ❌ Плохо | ✅ Хорошо |
|---|---|
| «Сделай красиво» | «Собери лендинг для [продукт], аудитория [X]. Бриф: …. Маршрут R1, Balanced. Constraint: без фиолетового и без стоковых фото» |
| «Улучши дизайн» (без критерия) | «Этот дэшборд выглядит как AI-мусор. Маршрут R4: unslop + design-deslop, потом ревью-гейт. Ничего не переписывай логически» |
| «Прочитай все скилы и сделай» | «Прочитай SKILL.md, работай в Lite mode. Тема: дашборд аналитики. Каждый график — через R8 и dataviz-eval» |
| «Добавь анимации, где сочтёшь нужным» | «Motion-pass по R14 на Balanced-диалах: только feedback-состояния, без scroll-хореографии. Стандарты ревью — review-animations» |

Промпт для выбора направления: «Дай 3 разных направления для [продукт], не 3 оттенка
одного — R7 + Explore-режим, сравнение side-by-side, потом я выберу».

## Что нового в v2.5.0 — деблоатинг, компактное ядро и строгий валидатор

- **Деблоатинг `sources/` (-71% веса, -63% файлов):** воспроизводимый скрипт `scripts/prune-sources.mjs` убрал из `sources/` нерелевантный груз (Rust-крейты и 25+ дублирующих зеркал `impeccable`, Playwright-снапшоты и `.mp4` из `world-class-web-design-os`, `docs/`-галереи, недизайнерские скилы из `anthropics-skills`/`wondelai-skills`, копирайтный `Apple_HIG.pdf`). Вес снизился с **286 МБ / 12 390 файлов / 548 SKILL.md** до **~83 МБ / 4 612 файлов / 297 SKILL.md**, 0 `.rs`-файлов.
- **Компактное ядро `SKILL.md` (-70% контекстного налога):** ядро сжато с 622 до ~185 строк (~3.1k токенов вместо ~11.2k); подробности вынесены в ленивые модули `orchestrator/` (`decision-and-modes.md`, `stages-playbook.md`, `review-and-council.md`).
- **Устранены противоречия спецификации:** разделён бюджет скилов для multi-stage маршрутов (1 owner + ≤1 secondary одновременно) и pipeline-маршрутов R3/R4/R8/R11/R14/R16 (последовательно, по 1 скилу на микрошаг); унифицирован 5-строчный шаблон R0 Minimal Contract; `SKILL.md` приведён к единому английскому стилю; добавлен корневой `LICENSE` (MIT для оркестратора).
- **Строгий валидатор и воспроизводимый `INDEX.md`:** `scripts/validate.mjs` парсит `graph.json` как JSON, проверяет все `owner_source + owner`, `secondary_pool`, `support`, `domain_skills`, `fallbacks`, версии, маршруты R0–R21, локальные картинки и `LICENSE`-файлы; `scripts/build-index.mjs` автогенерирует `INDEX.md` без рассинхрона; добавлен CI `.github/workflows/validate.yml`.

## Что нового в v2.4.0 — production-agent паттерны

**`graph.json`** — машиночитаемый skill graph: route → owner/support, stage →
owner/secondary pool, правила (1 owner, ≤1 secondary, ≤3 skills, ≤5 files, 2 fix
rounds) и именованные fallback-цепочки; граф главнее прозы SKILL.md, verifier
проверяет и его. Routing-строка получила `Owner = <skill>` и `Confidence =
high|medium|low` (low → 1–3 вопроса или явный assumptions-лист, без тихих догадок).
Верификация: **максимум 2 fix-раунда на этап** — не сошлось → стоп с доказательством,
«никогда не замалчивай несошедшийся gate после 2 раундов». **Direction Deal gate**:
R1/R2/R7/R19 не доходят до Build без принятой direction-card с полями visual thesis ·
palette deal · type deal · 1 signature moment · ban-list items. **Жёсткий ban-list
scan** (§3.4): Inter-by-default, фиолетовые градиенты, cards-in-cards, generic
3-column grids, фейковое соцдоказательство — fix или `kept because …`. **Multi-lens
review**: Stage 7 — минимум 4 линзы (visual, a11y/platform, motion/states,
copy/empty-error), каждая находка с severity и точным фикс. **Browser gate**: ≥2
viewports, чистая консоль, edge+empty states — иначе `assumed: no browser
verification`. Output Contract показывает owner-per-stage, fix rounds, ban-list
результат. Новый **ORCHESTRATOR-CHANGELOG.md** (behavior diffs для обновляющихся
mid-session) и **tests/briefs.md** (12 брифов ручной регрессии). DoD v2.4 выполнен —
[ROADMAP](ROADMAP.md).

## Что нового в v2.3.0 — читаемость и дисциплина

Decision Layer сжат до **исполняемого чеклиста из 5 строк** + обязательная routing-строка
(`Route = R# · Mode · Dials · Maturity`) до первого чтения. **R0** — закрытые правила
(максимум одна верификация + компактный контракт, всё), явный триггер выхода в полный
цикл, свой шаблон контракта. **Output Contract** — два уровня: Minimal (R0) и Full
(R1–R21) с секциями Decision Log / Constraints compliance / «что намеренно не
сделано»; пустые секции только с «none — because…». **Council** — только на дорогих
развилках, кап 3×3, вердикт одной строкой в Decision Log. **Mature-проекты**: новые
значения — только при доказанном gap, consistency > novelty — императив. Плюс:
железное правило «не объясняй правила оркестратора без запроса», единый статус
`Stage N complete → frozen`, Lite-режим перечисляет отключённые возможности, блок
Failure modes (§10). Полный список изменений — [ROADMAP](ROADMAP.md).

## Что нового в v2.2.0 — жёсткость и R0

Decision Layer перестроен в 5 нумерованных шагов с гейтом «ничего не открывается до
их прохождения»; R0 стал first-class маршрутом; появились Iron rules с формулировкой
нарушений, Output Contract и лёгкий Council. Подробности — в
[релизе v2.2.0](https://github.com/landie3310-bot/Design-master/releases/tag/v2.2.0).

## Что нового в v2.1.0 — decision layer и контроль качества

- **Decision layer** в начале оркестратора: meta-router («нужен ли он вообще»),
  **maturity check** (greenfield / существующий продукт / есть design system),
  режимы **Execute / Explore** и **Conservative / Balanced / Aggressive** с пятью
  dials (Variance, Motion, Density, Strictness, Novelty) — авто-выбор из брифа +
  ручное переопределение одной строкой.
- **Constraints register и frozen decisions**: пользовательские ограничения
  («без фиолетового», «оставить типографику») фиксируются письменно и проверяются
  на каждом гейте; принятые решения не пересматриваются без причины.
- **Handoff-артефакты + verification loops**: каждый этап заканчивается именованным
  артефактом (brief-card → direction-card → DESIGN.md → copy-sheet → build →
  motion-pass → review-report) и обязательной проверкой act → verify → fix;
  лимиты чтения (≤3 скила, ≤5 файлов на этап).
- **Частичное выполнение, смена маршрута в середине, параллельные ветки** (visual +
  motion), перезапуск отдельного этапа («переделай Stage X»).
- **Red-team гейт и калиброванная самооценка** (0–4 по шести осям с якорями; оценка
  выше 3 — только с артефактом проверки). Альтернативы на ключевых развилках в
  Explore/Aggressive. Запрет на «усреднение» стилей.
- **Нормативные приоритеты конфликтов по типу решения**: a11y/платформа выше вкуса,
  performance-числа выше эстетики, консистентность с DS выше новизны на зрелых
  проектах. Правила деградации при отсутствии/отключении коллекции (`assumed:`).
- **Стандартный отчёт**: Что сделано / **Decision Log** / Checks / Улучшения / Риски /
  Constraints compliance; короткая версия по умолчанию, развёрнутая по запросу.
- **Новые маршруты**: R19 moodboard/exploration, R20 motion system, R21 редизайн с
  сохранением узнаваемости; композиция маршрутов (R2+R8, R3+R4).
- **Тон и диалог**: уверенный голос без воды и извинений, статусы «Stage N complete»,
  «продолжай»/«переделай Stage X» без повторения контекста, молчаливый/объясняющий
  режимы.
- **[ROADMAP.md](ROADMAP.md)** — disposition всего бэклога (~90 пунктов) по статусам.

## Что нового в v2.0.0

- **17 новых коллекций** (13 → 30): моушн (`motion-design-skill` от LottieFiles,
  `design-motion-principles`), де-слоп (`unslop`, ★23k), дэшборды и **data-viz**
  (`dashboard-design-skill`, `dataviz-design-skill`, `data-visualization-skill` —
  Бертен/Тафти, `karthik-dataviz` — 17 скилов), **дизайн-токены и мульти-темы**
  (`design-tokens-skill` — DTCG, `design-system-skills` — 29 скилов),
  **нативные платформы** (`platform-design-skills` — iOS/macOS/watchOS/**Android/M3**/Web,
  `material-design-3`, `hig-agent-skills` — Apple HIG), **UX-райтинг**
  (`ux-writing-skill`), DESIGN.md (`claude-skill-design-md`), веб-ОС
  (`world-class-web-design-os` — 17 скилов, `global-design-skill`,
  `juliano-designer-skills`).
- **Оркестратор v2**: блок MUST FOLLOW, стоп-условия (узкая задача → узкий маршрут,
  ревью → сразу Stage 7, моушн → Stage 6), Lite-режим, 6 новых маршрутов (R6–R12:
  Figma→code, Data Viz, iOS, Android, токены/темы, Content Design), усиленный
  Content Design как отдельный этап (Stage 4), карта источников истины по data-viz,
  токенам и платформам.
- **`SOURCES.lock.md`** — все 30 источников запинены на конкретные коммиты +
  процедура обновления без поломки conflict map, + скрипт проверки
  `scripts/verify-references`.
- **INDEX.md** — карта «маршрут → primary-скилы» и секции всех новых источников.

## Зачем это нужно

ИИ-агенты одинаково рисуют «AI-мусор»: Inter везде, фиолетовые градиенты, карточки в
карточках, радужные графики. Лучшие практики дизайна уже написаны — но они разбросаны
по десяткам репозиториев с разной структурой и конфликтующими правилами.

**Design Master — Full** решает это тремя слоями:

1. **Оригинальная библиотека** — 33 коллекции, скопированных как есть: SKILL.md,
   references, скрипты, ассеты, базы данных. Ничего не сокращено и не переписано.
2. **Оркестратор [`SKILL.md`](SKILL.md)** — единственная точка входа: MUST FOLLOW,
   стоп-условия, этапы, маршруты «задача → связка скилов», кто источник истины по
   значениям, Lite-режим.
3. **Опись [`INDEX.md`](INDEX.md)** — карта «маршрут → primary-скилы» + инвентарь всех
   скилов с описаниями из их frontmatter. Версии — в [`SOURCES.lock.md`](SOURCES.lock.md).

## Как это работает

```mermaid
flowchart LR
    A[Задача] --> S{Стоп-условия}
    S -->|мелкий твик| T[Один topic-скил]
    S -->|только ревью| G[Stage 7 сразу]
    S -->|только моушн| M[Stage 6 + R14]
    S -->|полная задача| B{Триаж маршрута}
    B -->|лендинг/сайт| C[R1: этапы 1-7]
    B -->|дэшборд/SaaS| D[R2 + R8 data-viz]
    B -->|charts/data| DV[R8: Bertin → selector → color → eval]
    B -->|iOS| IOS[R9: HIG-пак]
    B -->|Android| AND[R10: M3-пак]
    B -->|токены/темы| TK[R11: DTCG + scales + dark-mode]
    B -->|копирайт| CD[R12: ux-writing]
    B -->|Figma| FG[R6: build-design]
    B -->|выглядит как AI| US[R4: unslop + design-deslop]
    C --> P[Полировка] --> G2[Ревью-гейт + anti-slop]
    G2 --> R[Отчёт §6]
```

Ключевые правила оркестратора:

- **Iron Rules (§1)** — читать только маршрутизированное по `graph.json`; значения брать из канона §3;
  бриф и `DESIGN.md` проекта выше любого скила; без anti-slop-контроля и ревью-гейта
  сдавать нельзя; платформенные пакеты не смешивать.
- **Стоп-условия (§2)** — мелкий твик не запускает цикл (R0 Fast Path); «только ревью» → сразу Stage 7;
  «только моушн» → Stage 6; контекст-бюджет → Lite.
- **Карта источников истины (§3)** — при конфликтах школ значения берутся из канона:
  моушн → `emil-skills`, WCAG-номера → `better-accessibility`, диаграммы →
  `diagram-design`, арт-дирекшн → `oil-ui` + `frontend-design`, каталоги →
  `ui-ux-pro-max`, DESIGN.md → `create-design-md`, **графики → Бертен/Тафти +
  `dataviz-selector`/`dataviz-color`, токены → DTCG + `design-system-skills`,
  iOS → HIG-пак, Android → `material-design-3` + M3-правила, микрокопирайт →
  `ux-writing-skill`**.
- **35 готовых маршрутов (R0–R34)** — от быстрого R0-твика и лендинга до Android по Material 3 и редизайна с сохранением узнаваемости.

## Состав библиотеки

**Итого: 33 коллекции · 320 SKILL.md · 4 643 файла · ~84 МБ**
(снапшоты `main` запинены в [`SOURCES.lock.md`](SOURCES.lock.md), очищены от тестов/дублей/видео воспроизводимым скриптом `scripts/prune-sources.mjs`).

### Ядро (v1)

| # | Коллекция | Автор | Лицензия | Скилов | Ключевое содержание |
|---|---|---|---|---:|---|
| 1 | [anthropics/skills](https://github.com/anthropics/skills) | Anthropic | Apache-2.0 | 20 | `frontend-design` — первоисточник анти-дефолтной школы; `canvas-design`, `brand-guidelines`, `theme-factory` |
| 2 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | NextLevelBuilder | MIT | 7 | BM25-поиск: 80 стилей, 194 палитры, 74 пары шрифтов, 34 паттерна, генератор дизайн-систем |
| 3 | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | 1 | `design-taste-frontend` v2.5: сборка сайтов уровня figma.com/x.ai, финиш-гейт в headless Chrome |
| 4 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache-2.0 | 1 (47 плейбуков) | 24 команды, детектор AI-мусора (62 правила), PRODUCT.md/DESIGN.md |
| 5 | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Cathryn Lavery | MIT | 1 | Диаграммы без слопа: 52 типа, бюджеты, 6 правил коннекторов |
| 6 | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT | 20 | Канон моушна: точные значения, стандарты ревью, физика Apple |
| 7 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Google Labs | Apache-2.0 | 16 | Скилы для Stitch MCP: generate-design, design-md, shadcn-ui |
| 8 | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | Dammyjay93 | MIT | 1+2 | Craft для дэшбордов/SaaS: intent-first, `/design-review`, `/design-deslop` |
| 9 | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Jakub Krehel | MIT | 16 | `better-colors/typography/layout/motion/accessibility/ui/writing` + ревью-движок `better-interface` |
| 10 | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | ibelick | MIT | 12 | `baseline-ui`, `create-design-md`, `improve-ui`, 18 реальных DESIGN.md |
| 11 | [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills) | MC Dean | MIT | 111 | 9 плагинов: ui-design, interaction-design, design-systems, visual-critique |
| 12 | [wondelai/skills](https://github.com/wondelai/skills) | Wondel.ai | MIT** | 66 | Скилы из бестселлеров: `top-design`, `web-typography`, `refactoring-ui`, `ux-heuristics` |
| 13 | [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) | oil-oil | MIT | 2 | Арт-дирекшн: teardown бенчмарков, tone-диалы, feel-таблица пружин (ZH/EN) |

### Добавления (v2)

| # | Коллекция | Автор | Лицензия | Скилов | Ключевое содержание |
|---|---|---|---|---:|---|
| 14 | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | LottieFiles | MIT | 1 | Моушн-принципы: тайминг, easing, хореография, Disney-принципы |
| 15 | [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | Kyle Zantos | MIT | 1 | Моушн-кукбук + анти-чеклист, два режима (build/review) |
| 16 | [heydamir/unslop](https://github.com/heydamir/unslop) | heydamir | CC-BY-4.0 | 1 | «Вайбкод» → осмысленный дизайн: направление из продукта, до/после |
| 17 | [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) | Otabek Abdiraimov | MIT | 1 | Честный дэшборд: KPI-плитки, графики, date-pickers, web + SwiftUI |
| 18 | [Dheemant19/dataviz-design-skill](https://github.com/Dheemant19/dataviz-design-skill) | Dheemant | MIT | 1 | Правила выбора и ревью графиков |
| 19 | [vikast908/data-visualization-skill](https://github.com/vikast908/data-visualization-skill) | Vikas | MIT | 1 | Бертен «Semiology of Graphics» + Тафт: честность, плотность |
| 20 | [skthewimp/karthik-data-visualization-skill](https://github.com/skthewimp/karthik-data-visualization-skill) | Karthik | MIT | 17×2 | Полный data-viz конвейер: selector, color, annotations, precision, eval, fix |
| 21 | [ilikescience/design-tokens-skill](https://github.com/ilikescience/design-tokens-skill) | ilikescience | MIT | 1 | Дизайн-токены по спецификации DTCG: формат, валидация, трансформации |
| 22 | [moesuito/claude-skill-design-md](https://github.com/moesuito/claude-skill-design-md) | moesuito | Apache-2.0 | 1 | Визуальная айдентика → DESIGN.md + design-showcase.html |
| 23 | [dylantarre/design-system-skills](https://github.com/dylantarre/design-system-skills) | Dylan Tarre | MIT | 29 | Токен-масштабы (OKLCH, spacing, type, motion, z-index), dark-mode, React/Vue/Angular/Svelte, figma/style-dictionary |
| 24 | [staurus86/global-design-skill](https://github.com/staurus86/global-design-skill) | staurus86 | MIT | 1 | Design OS: blueprints, токены, валидаторы, паттерны † |
| 25 | [justinwetch/HIGAgentSkills](https://github.com/justinwetch/HIGAgentSkills) | Justin Wetch | MIT | 1 | Apple HIG как справочник для агентов |
| 26 | [ehmo/platform-design-skills](https://github.com/ehmo/platform-design-skills) | ehmo | MIT | 8 | 300+ правил: iOS, iPadOS, macOS, watchOS, tvOS, visionOS, Android (M3), Web/WCAG 2.2 |
| 27 | [skydashnet/material-design-3-ui-skill](https://github.com/skydashnet/material-design-3-ui-skill) | skydashnet | MIT | 1 | Material 3 / Material You / M3 Expressive: дизайн + ревью |
| 28 | [content-designer/ux-writing-skill](https://github.com/content-designer/ux-writing-skill) | content-designer | MIT | 1 | Системный UX-райтинг: кнопки, ошибки, empty states, онбординг |
| 29 | [Lrinvl1203/world-class-web-design-os](https://github.com/Lrinvl1203/world-class-web-design-os) | Lrinvl1203 | MIT | 17 | Веб-ОС: art-direction, design-system, frontend-implementation, motion-engine, visual-qa, creative-web (3D/WebGL) |
| 30 | [julianoczkowski/designer-skills](https://github.com/julianoczkowski/designer-skills) | julianoczkowski | Apache-2.0 | 8 | Воркфлоу: grill-me, design-brief, brief-to-tasks, information-architecture, design-review |
| 31 | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | greensock | MIT | 8 | GSAP, ScrollTrigger, таймлайны и фреймворки |
| 32 | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | addyosmani | MIT | 2 | Core Web Vitals и производительность |
| 33 | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | CloudAI-X | MIT | 13 | Three.js, шейдеры, материалы и React Three Fiber |

\** Wondelai — парафраз книг с указанием авторов. † `global-design-skill` идёт без
демо-галерей `examples/` и `redesigns/` апстрима (~188 МБ PNG) — сам скилл полон.

> **Не включены** (нет open-source лицензии): [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide),
> [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills),
> [markj81/ux-writing](https://github.com/markj81/ux-writing) — используйте напрямую из
> оригиналов локально; маршруты работают и без первых двух.

📋 Полная опись всех скилов — путями и описаниями — в [`INDEX.md`](INDEX.md);
карта «маршрут → primary-скилы» — в его начале.

## Установка

### Вариант 1 — одной командой

```bash
npx skills add landie3310-bot/Design-master
```

### Вариант 2 — целиком как один скил

Скопируйте папку репозитория в каталог скилов агента:

| Агент | Проект | Глобально |
|---|---|---|
| Claude Code | `.claude/skills/design-master-full/` | `~/.claude/skills/design-master-full/` |
| Codex / Antigravity / универсально | `.agents/skills/design-master-full/` | `~/.agents/skills/design-master-full/` |
| Cursor | `.cursor/skills/design-master-full/` | — |
| Windsurf | `.windsurf/skills/design-master-full/` | — |
| GitHub Copilot | `.github/skills/design-master-full/` | `~/.copilot/skills/design-master-full/` |
| Gemini CLI | `.gemini/skills/design-master-full/` | `~/.gemini/config/skills/…` |
| DeepSeek Harness | `.dsh/skills/design-master-full/` | `~/.dsh/skills/design-master-full/` |

### Вариант 3 — точечно

Библиотека велика, а для задачи нужны 1–3 скила. Найдите нужный по
[`INDEX.md`](INDEX.md) и скопируйте только его папку:

```bash
cp -r sources/jakub-skills/skills/better-interface  .claude/skills/better-interface
cp -r sources/taste-skill/skills/taste-skill       .claude/skills/design-taste-frontend
```

### Вариант 4 — гибрид

Держите библиотеку локально и указывайте путь в промпте:

```text
Прочитай design-master-full/SKILL.md и собери дэшборд аналитики для [продукт].
Маршрут R2 + R8. Перед сдачей anti-slop + dataviz-eval.
```

## Использование: промпт → маршрут

| Промпт | Маршрут | Что подключит оркестратор |
|---|---|---|
| «Собери лендинг для кофейни по этому брифу» | R1 | Этапы 1–7: oil-ui + frontend-design → deal палитр (taste-skill, каталог) → копирайт (Stage 4) → сборка → ревью-гейт |
| «Собери SaaS-дашборд аналитики» | R2 + R8 | interface-design + dashboard-design-skill; каждый график — data-viz маршрут; формы/состояния из interaction-design |
| «Нарисуй графики для этого датасета» | R8 | data-visualization (Бертен/Тафт) → dataviz-selector → dataviz-color → annotations → dataviz-eval |
| «Сделай приложение для iOS» | R9 | platform-design-skills/ios + hig-agent-skills + apple-design (физика) |
| «Сделай приложение под Android по Material» | R10 | platform-design-skills/android + material-design-3 (никакого HIG) |
| «Настрой токены + тёмную тему» | R11 | design-tokens-skill (DTCG) + design-system-skills (scales, dark-mode) + style-dictionary |
| «Перепиши тексты интерфейса» | R12 | ux-writing-skill + better-writing; empty/error states — обязательный подэтап |
| «Этот интерфейс выглядит как AI-мусор» | R4 | unslop + design-deslop + baseline-ui + ban-лист oil-ui + ai-smell-detector |
| «Покритикуй чекаут, без правок» | R3 | better-interface → visual-critique → impeccable audit → severity 0–4 |
| «Перенеси дизайн из Figma» | R6 | build-design (без MCP) + figma token-sync; отчёт о fidelity |
| «Дай 3 разных направления» | R7 | oil-ui direction workflow + variant + difference check |
| «Добавь анимации» | R14 | emil-design-eng → animate → choreograph → review-animations; Lottie — motion-design-skill |
| «Архитектурная диаграмма системы» | R5 | diagram-design: бюджеты, 6 правил коннекторов |

## Кейсы: до / после

Разборы-сценарии типовых задач: что приносит «до» (типовые AI-паттерны) и что меняет
маршрут оркестратора. Иллюстрации — реальные файлы из состава библиотеки.

### Кейс 1 — Лендинг: «вайбкод» → осмысленный дизайн

**До** (типовые признаки): дефолтный Inter + фиолетовый градиент, hero-степлер из
стоковых фото, карточки в карточках, копирайт «Мы — команда профессионалов…».
**Маршрут**: R1 (этапы 1–7) + R4, если уже сгенерировано. **Что меняют скилы**:
`oil-ui` разбирает бенчмарки на 6–10 элементов и ставит tone-диалы → `taste-skill`
определяет kind (product/service) и «спорит» палитру и типографику → `frontend-design`
проводит two-pass самопроверку против дефолтов → `unslop` возвращает характер: направление
из самого продукта, цвет и иконки вместо стоков. Финал — ревью-гейт Stage 7.
Иллюстрация из состава (`sources/unslop/skills/unslop/references/refs/`):
![unslop hero after](sources/unslop/skills/unslop/references/refs/unslop-hero-after.webp)

### Кейс 2 — SaaS-дашборд: от «радужных графиков» к честным

**До**: пирог-чарт на 12 секторов, радужная палитра, KPI-плитки без контекста,
случайная плотность. **Маршрут**: R2 + R8. **Что меняют скилы**: `data-visualization-skill`
(Бертен/Тафт) задаёт кодирование и честность → `dataviz-selector` выбирает типы графиков
(бары вместо пирога, сортировка, одна серия — один акцент) → `dataviz-color` — палитра,
переживающая CVD и grayscale → `dashboard-design-skill` — KPI-плитки, date-pickers,
ранжированные списки и плотность сетки. Каждый рендер проходит `dataviz-eval`.
Примеры целевого вида (`sources/dashboard-design-skill/docs/images/`):
![dashboard example](sources/dashboard-design-skill/docs/images/example-sales.jpg)

### Кейс 3 — Редизайн существующего продукта на токены + тёмную тему

**До**: цвета хардкодом, нет шкал, «тёмная тема» — инверсия. **Маршрут**: R11 + R16
порциями. **Что меняют скилы**: `design-tokens-skill` фиксирует DTCG-формат →
`design-system-skills` строит архитектуру primitive → semantic → component и шкалы
(OKLCH, spacing, type, motion) → `dark-mode` вводит семантические токены вместо инверсии →
`style-dictionary` собирает пайплайн в CSS/iOS/Android → `better-colors` проверяет
рампы и контраст → ревью-гейт после каждой партии миграции. Референс целевого уровня —
демо из `world-class-web-design-os`:
![web design os demo](sources/world-class-web-design-os/site/assets/web-design-os-demo.webp)

## Требования

- **Базовый набор**: любой агент с поддержкой Agent Skills (папка + SKILL.md).
- **Опциональные инструменты внутри коллекций**: `taste-skill` — Node 22+ и
  Chrome/Edge; `ui-ux-pro-max` — Python 3 (stdlib only); `impeccable` — движок
  скачивается при первом запуске; `diagram-design` — Python для экспорта;
  `karthik-dataviz` — работает как инструкции (MCP-сервер опционален).

## Обновление библиотеки (без поломки conflict map)

Все версии запинены в [`SOURCES.lock.md`](SOURCES.lock.md). Процедура: скачать tarball
нужного источника → заменить папку `sources/<имя>/` → обновить SHA в lock-файле →
прогнать `scripts/verify-references.ps1|sh` (проверяет, что каждый путь из SKILL.md §3
и карты маршрутов INDEX.md существует) → обновить итоги в README и INDEX. Полный чеклист
из 7 шагов — в конце [`SOURCES.lock.md`](SOURCES.lock.md). Правило: **слабый источник
заменяется добавлением нового слага, а не перезаписью старого**.

## Структура репозитория

```
design-master-full/
├── SKILL.md                 ← компактное ядро оркестратора v3.2
├── orchestrator/            ← ленивые модули: decision-and-modes, stages-playbook, review-and-council
├── graph.json               ← машиночитаемый skill graph v1.1: owners, stages, rules, fallbacks
├── INDEX.md                 ← автогенерируемая опись: карта R0–R34 + 33 коллекции и инвентарь
├── SOURCES.lock.md          ← запиненные коммиты 33 источников + процедура обновления
├── ORCHESTRATOR-CHANGELOG.md← behavior diffs оркестратора по версиям (для mid-session)
├── ROADMAP.md               ← живой приоритетный бэклог и Definition of Done
├── LICENSE                  ← MIT для оркестратора (коллекции в sources/ — под своими лицензиями)
├── README.md                ← этот файл
├── scripts/                 ← validate.mjs, prune-sources.mjs, build-index.mjs, verify-references.*
├── tests/briefs.md          ← 12 брифов регрессии маршрутизации
└── sources/                 ← 33 отобранные коллекции (~84 МБ после prune-sources.mjs)
```

Копия сделана из tarball-экспортов GitHub, поэтому внутри нет `.git`. В
`wondelai-skills` и `karthik-dataviz` зеркальные папки под разные инструменты —
дубли контента, а не разные скилы. Обновление — через `SOURCES.lock.md`.

## Лицензии

Содержимое `sources/` принадлежит авторам коллекций и распространяется на их условиях:

| Лицензия | Коллекции |
|---|---|
| MIT | ui-ux-pro-max · taste-skill · diagram-design · emil-skills · interface-design · jakub-skills · ibelick-ui-skills · designer-skills · wondelai-skills · oil-ui · motion-design-skill · design-motion-principles · dashboard-design-skill · dataviz-design-skill · data-visualization-skill · karthik-dataviz · design-tokens-skill · design-system-skills · global-design-skill · hig-agent-skills · platform-design-skills · material-design-3 · ux-writing-skill · world-class-web-design-os |
| Apache-2.0 | anthropics-skills · impeccable · stitch-skills · claude-skill-design-md · juliano-designer-skills |
| CC-BY-4.0 | unslop — при переиспользовании сохраняйте атрибуцию © heydamir |

Три коллекции без open-source лицензии (figma/mcp-server-guide, vercel-labs/agent-skills,
markj81/ux-writing) в эту поставку **не включены**. Публикуя форк, проверяйте лицензии
добавляемых коллекций. Прочее: шрифты в `anthropics-skills/skills/canvas-design` — OFL;
иконки в `diagram-design` — Tabler (MIT) и Simple Icons (CC0); в текстах wondelai
сохранены партнёрские ссылки Amazon — как в оригинале.

## Благодарности

Эта библиотека — компиляция. Всё merit принадлежит авторам оригиналов:

**Anthropic** · **NextLevelBuilder** · **Leonxlnx** · **Paul Bakaus** ·
**Cathryn Lavery / LittleMight** · **Emil Kowalski** · **Google Labs** · **Dammyjay93** ·
**Jakub Krehel** · **ibelick** · **MC Dean / Owl-Listener** · **Wondel.ai** · **oil-oil** ·
**LottieFiles** · **Kyle Zantos** · **heydamir** · **Otabek Abdiraimov** · **Dheemant** ·
**Vikas** · **Karthik** · **ilikescience** · **moesuito** · **Dylan Tarre** ·
**staurus86** · **Justin Wetch** · **ehmo** · **skydashnet** · **content-designer** ·
**Lrinvl1203** · **julianoczkowski**.

Ссылки на оригиналы — в таблицах [«Состав библиотеки»](#состав-библиотеки) и
[`SOURCES.lock.md`](SOURCES.lock.md); лучшая благодарность авторам — звёзды их репозиториям.

## FAQ

<details>
<summary><b>Почему репозиторий такой большой?</b></summary>
Полная версия — это оригиналы целиком: скрипты проверок, базы данных (194 палитры,
74 пары шрифтов), шрифты, ассеты. Агент читает килобайты, а не мегабайты — маршрутизацию
держит SKILL.md. Если размер критичен: точечная установка (вариант 3), Lite-режим или
компактный <code>design-master</code> из Releases.
</details>

<details>
<summary><b>Скилы конфликтуют между собой — чей прав риск?</b></summary>
Оркестратор фиксирует источник истины по каждому домену значений (моушн — Emil, WCAG —
better-accessibility, графики — Бертен/Тафт + karthik, токены — DTCG + design-system-skills,
iOS — HIG, Android — Material 3) и порядок приоритетов: бриф → DESIGN.md проекта →
первичный скил режима. См. раздел 3 SKILL.md.
</details>

<details>
<summary><b>Как обновить коллекцию, не сломав оркестратор?</b></summary>
Через <code>SOURCES.lock.md</code>: tarball → замена папки → новый SHA → скрипт
<code>verify-references</code> → диф процедур из 7 шагов в конце lock-файла. Слабый
источник заменяется добавлением нового слага, маршруты правятся в том же коммите.
</details>

<details>
<summary><b>Работает ли это с агентом X?</b></summary>
Если агент умеет читать файлы по пути и поддерживает формат Agent Skills (папка +
SKILL.md с frontmatter) — да. Проверено по документации: Claude Code, Codex, Cursor,
Windsurf, GitHub Copilot, Gemini CLI, OpenCode, DeepSeek Harness и др.
</details>

<details>
<summary><b>Можно ли добавить свою коллекцию?</b></summary>
Да: положите папку в <code>sources/</code>, запишите её коммит в
<code>SOURCES.lock.md</code>, добавьте строку в таблицы «Состав» и секцию в
<code>INDEX.md</code>, при необходимости — маршрут R… в SKILL.md §5.
</details>

<details>
<summary><b>Где Figma-, Vercel- и markj81-коллекции?</b></summary>
Не включены из-за отсутствия лицензии. Установите их отдельно локально:
<code>npx skills add vercel-labs/agent-skills</code> и клон
<code>github.com/figma/mcp-server-guide</code> — маршруты оживут (см. «Не включены»).
</details>
