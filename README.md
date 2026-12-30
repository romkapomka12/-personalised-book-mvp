# Yours in Story

Персоналізовані дитячі книги. **v0.5.1 — Stabilization & Release завершено функціонально**: PR №1, №2 та №3 merged. Релізний SHA `7ca8d0554442f9b0df8a87df192cffcd6e142b75`, версія 0.5.1. [Production](https://project-zuadn.vercel.app): сторінка 200, API 503 — приймання заявок вимкнене. [Закриття релізу й стан тегів](docs/development/release-closure.md).

## Реалізовано

Studio v0.6.0: PR №5 зі Story Engine merged, демо-тексти погоджені. Наступний етап додає `/studio` локально та у Preview: три кроки майстра, фото лише в пам’яті, opt-in чернетку й тимчасовий результат. На Production маршрут повертає 404. Мапа/редактор/читач — наступні PR. [Wizard і чернетка](docs/architecture/studio-wizard-draft.md) · [Story Engine](docs/architecture/studio-story-engine.md) · [12 варіантів](tests/fixtures/studio/editorial-review.md) · [майбутній Character Engine](docs/architecture/future-character-engine.md). Версія пакета поки 0.5.1; hosted settings не змінювалися.

- Next.js App Router, React, TypeScript strict, Tailwind, React Hook Form і Zod.
- Погоджений тимчасовий мінімальний лендінг: коротка пропозиція, умовна обкладинка, три кроки, форма, приватність і контакти. Остаточний брендований дизайн відкладено; непідтверджених цін немає.
- Фото до 10 МБ переглядається лише локально; вміст, назва й object URL не надсилаються.
- Серверний API заявок, ідемпотентність, транзакційні requests/consents, спільний rate limit, Formspree-адаптер.
- Browser/SSR-клієнти Supabase з publishable key та окремий привілейований серверний запис. Вхід покупців ще не реалізовано.
- SQL-міграції, явні GRANT, RLS deny-політики для браузерних ролей і server-only аудит доступів.
- v0.5.1: provider accepted / confirmed failure / unknown outcome, структурована діагностика без персональних даних і без автоматичного retry. Четверту SQL-міграцію погоджено й застосовано до DEV 2026-12-27; історія 4/4, доступи Development/Preview 8/8, Security Advisor без WARN/ERROR. Public intake вимкнений. [Звіт міграції](docs/development/notification-migration-verification.md).

Мінімальний стек: Next.js, Vercel, Supabase, GitHub. Без VPS, Python backend, Redis, платного CI та AI API. Кожна функція — окрема гілка й перевірений PR у main; Story Engine використовує локальні Template/Mock Provider без платних API.

Vercel `yours-in-story/yours-in-story-dev`, Supabase DEV `uqdrvwcthcksoplqmdji` (eu-central-1). PR №3 відновив автоматичні Production deployments із main; Ready deployment відповідає релізному SHA. Старий Production `4137684` збережено. GitHub Pages — legacy, не основний хостинг. Окремої Production Supabase ще немає; повне розділення середовищ — [Backlog / Deferred](docs/product/backlog.md).

Поточна зовнішня перевірка 2026-12-27: історична адреса GitHub Pages `https://romkapomka12.github.io/-personalised-book-mvp/` повертає **404**. Налаштування Pages у цьому спринті не змінювали; причина ще не встановлена, потрібна окрема перевірка власником. Наявність старих HTML-файлів і успішного історичного deploy не доводить поточну доступність сайту.

[Vercel Preview](https://yours-in-story-22kt9pkvg-yours-in-story.vercel.app) — тимчасовий інтерфейс; потрібен вхід у Vercel. Розгортання відповідає head PR `4efd7c6`. Приймання заявок вимкнене: HTTP 503 повторно підтверджено 2026-12-27. Історичні HTTP-перевірки головної/приватності/redirect/robots пройшли. [Desktop](docs/design/temporary-desktop.png) · [Mobile](docs/design/temporary-mobile.png).

## Запуск

Node **24.24.0**, npm. На цьому Windows-комп’ютері runtime встановлено окремо від системного Node:

```powershell
. ./scripts/use-node.ps1
npm ci
npx vercel@latest env run --environment development --scope yours-in-story -- npm run dev
```

Сайт: http://localhost:3000. Потрібна авторизація Vercel CLI та наявна локальна прив’язка. `npm run dev` також працює зі змінними вашого середовища або `.env.local`; власник заповнює секрети самостійно. Файли середовища не комітити й не виводити.

Без готової серверної конфігурації `REQUESTS_ENABLED=false`; API повертає безпечний 503. Успіх не імітується. Публічні Supabase-клієнти не можуть читати або записувати заявки.

Hosted dev: міграції основи й погоджене виправлення прав `rls_auto_enable()` застосовано 2026-12-20. Після погодженого hosted-тесту 2026-12-27 підтверджено одну заявку/згоду, повтор без дублів, локальність фото та отримання одного листа. Адаптер записав `failed` попри доставку; причина не доведена. Тестові записи й увімкнений Preview видалені, поточний API знову 503. Development/Preview мають 8/8 перевірок доступу й вимкнений intake. Історичні runtime-логи неповні; білінговий блокер CI усунено. Деталі — у [hosted verification](docs/development/hosted-verification.md).

## Перевірки

Перед merge: `npm run verify` (lint/typecheck/unit/PostgreSQL/build/перевірка клієнтських артефактів) або `npm run verify:full` (+ Chromium/Playwright). Усі автоматичні перевірки локальні, intake примусово вимкнений. [Процес і вимоги](docs/development/testing.md).

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npx vercel@latest env run --environment development --scope yours-in-story -- npm run verify:connection
```

Vitest перевіряє SQL-міграції на PostgreSQL/PGlite та серверну логіку. Playwright перевіряє форму й лендінг на desktop/mobile. Для hosted-перевірки використовуємо лише синтетичні дані. Актуальні результати та блокери — у workbench.

GitHub Actions відновлено після виправлення способу оплати власником: [Application checks 52103388137](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52103388137), attempt 2, SUCCESS на `4c2493b`. Білінг більше не є активним блокером. Перед merge потрібен успішний Application checks саме для актуального head PR; `npm run verify:full` залишається локальною перевіркою. CI запускається для PR у main, push у main та вручну; застарілі запуски одного PR/гілки скасовуються. GitHub Actions — CI, Vercel — розгортання, Supabase — БД, VS Code — розробка.

## Supabase CLI та MCP

CLI зафіксовано в devDependencies. Каталог міграцій уже існував; додано `supabase/config.toml` без зміни hosted-настроювань. CLI v3 підтримує цей TOML; для нових проєктів його init за замовчуванням створює JSONC.

Вхід у власному терміналі: `npx supabase login`. Потім `npx supabase link --project-ref uqdrvwcthcksoplqmdji`.

Плагін `supabase-community/supabase-plugin` встановлено для Codex. Для появи MCP-інструментів перезапустіть Codex; перший виклик може відкрити OAuth-вхід у браузері. Перезапуск не потрібен для роботи через CLI.

`db pull`, зміна migration history, `db push`, `config push` та deployment функцій потребують показу конкретних змін і окремого погодження власника. Поточний застосунок використовує Data API, тому пароль PostgreSQL для звичайної роботи заявок не потрібний.

## Документація

- [Підключення hosted dev](docs/development/setup.md)
- [Змінні середовища](docs/development/environment.md)
- [Архітектура/API](docs/architecture/overview.md)
- [Стани сповіщення й застосована DEV-міграція](docs/architecture/notification-outcomes.md)
- [Закриття v0.5.1](docs/development/release-closure.md)
- [Backlog середовищ і процес розробки](docs/product/backlog.md)
- [Інвентар матеріалів Story Engine](docs/product/story-engine-inventory.md)
- [Локальна перевірка перед merge](docs/development/testing.md)
- [Software Factory v0.1 — ролі, незалежний QA/Review та робота у VS Code](docs/development/software-factory/README.md)
- [Стабілізація та план релізних тегів](docs/development/stabilization-release.md)
- [База та доступи](docs/architecture/database.md)
- [Приватність](docs/security/privacy.md)
- [Поточний checkpoint](workbench/v051-stabilization/session-status.md)

Тег `v0.4` зберігає підтверджену стару версію локально. Старі HTML/CSS/JS залишаються для поточного GitHub Pages.
