# Yours in Story

Персоналізовані дитячі книги. **v0.5 — Foundation & Migration**, гілка `feat/nextjs-foundation`, [Draft PR №1](https://github.com/romkapomka12/-personalised-book-mvp/pull/1).

## Реалізовано

- Next.js App Router, React, TypeScript strict, Tailwind, React Hook Form і Zod.
- Погоджений тимчасовий мінімальний лендінг: коротка пропозиція, умовна обкладинка, три кроки, форма, приватність і контакти. Остаточний брендований дизайн відкладено; непідтверджених цін немає.
- Фото до 10 МБ переглядається лише локально; вміст, назва й object URL не надсилаються.
- Серверний API заявок, ідемпотентність, транзакційні requests/consents, спільний rate limit, Formspree-адаптер.
- Browser/SSR-клієнти Supabase з publishable key та окремий привілейований серверний запис. Вхід покупців ще не реалізовано.
- SQL-міграції, явні GRANT, RLS deny-політики для браузерних ролей і server-only аудит доступів.

Hosted dev: Vercel `yours-in-story/yours-in-story-dev`, Supabase `uqdrvwcthcksoplqmdji` (eu-central-1). Нових проєктів не створюємо. Production, main і поточний GitHub Pages не перемикаємо.

[Vercel Preview](https://yours-in-story-7i5m949cx-yours-in-story.vercel.app) — тимчасовий інтерфейс; потрібен вхід у Vercel. HTTP-перевірки пройшли: головна/приватність 200, `privacy.html` 308, robots забороняє індексацію. Приймання заявок вимкнене (503) до перевірки hosted-схеми та серверного ключа. [Desktop](docs/design/temporary-desktop.png) · [Mobile](docs/design/temporary-mobile.png).

## Запуск

Node **24.24.0**, npm. На цьому Windows-комп’ютері runtime встановлено окремо від системного Node:

```powershell
. ./scripts/use-node.ps1
npm ci
npx vercel@latest env run --environment development --scope yours-in-story -- npm run dev
```

Сайт: http://localhost:3000. Потрібна авторизація Vercel CLI та наявна локальна прив’язка. `npm run dev` також працює зі змінними вашого середовища або `.env.local`; власник заповнює секрети самостійно. Файли середовища не комітити й не виводити.

Без готової серверної конфігурації `REQUESTS_ENABLED=false`; API повертає безпечний 503. Успіх не імітується. Публічні Supabase-клієнти не можуть читати або записувати заявки.

Hosted dev: дві міграції основи та окреме погоджене виправлення прав `rls_auto_enable()` застосовано 2026-12-20. Усі 8 перевірок доступу заявок проходять у Development/Preview; Security Advisor не показує WARN/ERROR. Власник відклав hosted-тест заявки/email, тому приймання залишається вимкненим. Деталі в [конфігурації середовища](docs/development/environment.md).

## Перевірки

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

GitHub Actions залишено увімкненим; білінгове блокування акаунта власник вирішує окремо. Локальні результати не означають успіх remote CI.

## Supabase CLI та MCP

CLI зафіксовано в devDependencies. Каталог міграцій уже існував; додано `supabase/config.toml` без зміни hosted-настроювань. CLI v3 підтримує цей TOML; для нових проєктів його init за замовчуванням створює JSONC.

Вхід у власному терміналі: `npx supabase login`. Потім `npx supabase link --project-ref uqdrvwcthcksoplqmdji`.

Плагін `supabase-community/supabase-plugin` встановлено для Codex. Для появи MCP-інструментів перезапустіть Codex; перший виклик може відкрити OAuth-вхід у браузері. Перезапуск не потрібен для роботи через CLI.

`db pull`, зміна migration history, `db push`, `config push` та deployment функцій потребують показу конкретних змін і окремого погодження власника. Поточний застосунок використовує Data API, тому пароль PostgreSQL для звичайної роботи заявок не потрібний.

## Документація

- [Підключення hosted dev](docs/development/setup.md)
- [Змінні середовища](docs/development/environment.md)
- [Архітектура/API](docs/architecture/overview.md)
- [База та доступи](docs/architecture/database.md)
- [Приватність](docs/security/privacy.md)
- [Поточний checkpoint](workbench/nextjs-foundation/session-status.md)

Тег `v0.4` зберігає підтверджену стару версію локально. Старі HTML/CSS/JS залишаються для поточного GitHub Pages.
