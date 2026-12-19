# Yours in Story

Персоналізовані ілюстровані дитячі книги. Поточний спринт: **v0.5 — Foundation & Migration**.

## Стан

- **v0.4:** статичний StoryHero на GitHub Pages; Formspree + Google Sheets. Власник підтвердив наскрізну доставку. Збережений тег `v0.4`.
- **v0.5, у розробці:** Next.js, TypeScript strict, Tailwind, React Hook Form, Zod; API та міграції Supabase для текстових заявок без входу.
- Дизайн повного лендінгу очікує погодження. Наразі Next.js показує робочу основу форми та приватність.
- Supabase/Vercel потребують створення акаунтів власником; реальний Preview і доставка з нової версії ще не підтверджені.
- `main` і опублікований GitHub Pages не перемикаємо. Гілка: `feat/nextjs-foundation`.
- [Чернетка PR №1](https://github.com/romkapomka12/-personalised-book-mvp/pull/1). GitHub Actions заблоковано питанням білінгу акаунта до запуску тестів; локальні перевірки пройшли.

## Запуск

Потрібен Node **24.24.0** (LTS-гілка 24) та npm. Версії залежностей зафіксовані у lockfile.

На цьому Windows-комп’ютері Node встановлено окремо від системної v21:

```powershell
. ./scripts/use-node.ps1
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Сайт: http://localhost:3000. Без налаштованої бази форма повідомляє про недоступність приймання заявок; локального «успішного» збереження немає. В інших середовищах установіть версію з `.nvmrc` своїм менеджером Node.

## Макет для погодження

- [Адаптивний HTML](docs/design/mockup.html)
- [Комп’ютер](docs/design/desktop.png)
- [Телефон](docs/design/mobile.png)

`npm run design:serve` відкриває макет на http://127.0.0.1:4173. Це окремий прототип; його поля не надсилають дані.

## Перевірки

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest запускає SQL-міграцію на вбудованому PostgreSQL (PGlite) та перевіряє API й логіку доставки. Playwright перевіряє production build на комп’ютері й мобільному viewport. Усі дані синтетичні, email у тестах замінено імітацією провайдера. Це не замінює фінальної перевірки на Supabase/Vercel.

## Документація

- [Архітектура та API](docs/architecture/overview.md)
- [База даних](docs/architecture/database.md)
- [Підключення середовищ](docs/development/setup.md)
- [Приватність та робота із заявками](docs/security/privacy.md)
- [Продукт і roadmap](docs/product/roadmap.md)
- [Поточний статус](workbench/nextjs-foundation/session-status.md)

Фото та його назва не входять до запитів. Ключі, паролі й реальні заявки не можна комітити.
