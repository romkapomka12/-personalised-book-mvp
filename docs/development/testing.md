# Локальні перевірки перед merge

Studio PR 2: Playwright запускає два локальні сервери одного build: Preview на 3100 і Production-guard на 3101 (VERCEL_ENV=production перекриває APP_ENV=preview). Обидва порти мають бути вільні. Production-перевірка не звертається до hosted-сайту: `/studio` має повертати 404. Додані browser-сценарії Wizard, opt-in чернетки, фото лише в пам’яті, storage failures/conflicts і мобільного інтерфейсу. Розширення тестів не змінює GitHub Actions workflow.

Node 24 LTS, npm; на цьому Windows-комп’ютері спочатку `. ./scripts/use-node.ps1`. Після отримання гілки — `npm ci`.

```powershell
npm run verify
# Один раз встановити тестовий браузер, якщо він відсутній:
npx playwright install chromium
npm run verify:full
```

`verify`: lint → TypeScript → Vitest unit/integration → production build → перевірка клієнтських артефактів на серверні ключі/маркери. Перша помилка зупиняє виконання. `verify:full` додатково перевіряє Chromium і вільний localhost:3100 та запускає Playwright на новому локальному сервері. `verify:browser` повторює лише браузерні тести після готового build. `npm run test:db` — лише локальні PostgreSQL-контракти.

Скрипт не відкриває env-файли: очищає hosted-конфігурацію дочірніх процесів і примусово задає `REQUESTS_ENABLED=false`. Next.js може штатно завантажувати `.env.local`, але порожні process.env overrides та вимкнений intake мають пріоритет. Vitest за замовчуванням блокує fetch; тест має явно встановити mock. Не замінювати цей запуск на hosted URL. Playwright має фіксований `127.0.0.1:3100`, не перевикористовує вже запущений сервер і не отримує серверного ключа. Тестові фото — синтетичні PNG, дані — вигадані.

PGlite виконує справжній PostgreSQL SQL у пам’яті та застосовує всі міграції лише до тимчасової локальної БД. Docker/акаунт Supabase не потрібні. Це не перевірка hosted PostgREST, реального багатопроцесного PostgreSQL чи мережевої доставки листів. Немає команд db push/reset/pull у verify. Міграцію v0.5.1 окремо погоджено й застосовано до DEV 2026-12-27; [hosted-перевірка](notification-migration-verification.md) не є частиною автоматичного локального запуску.

Перед merge перевірити diff, версії package.json/lockfile, результат `verify:full`, стан PR і Preview із вимкненим intake. **Успішний remote Application checks для актуального head PR — обов’язкова частина процесу.** Після кожного push дочекатися саме його результату; попередній успіх іншого SHA не замінює поточну перевірку. Це робоча вимога, а не твердження про налаштований GitHub branch protection.

Історія: billing lock перешкоджав старту runner. Власник виправив спосіб оплати; [run 52103388137](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52103388137), attempt 2, на `4c2493b` завершився SUCCESS, job `161118789658`; усі перевірки пройшли. Білінг закритий як блокер; CI не вимикаємо й не переносимо на Vercel.

Workflow: PR із base main; push у main; workflow_dispatch. Ручний запуск стане доступним після потрапляння цієї конфігурації до default branch main. Concurrency `${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}` та cancel-in-progress скасовують застарілі запуски одного PR/гілки, зберігаючи незалежні PR. `permissions: contents: read`; набір перевірок без змін. Автоматичного merge/створення PR та прав запису немає. [GitHub concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency).

Hosted schema/settings changes, увімкнення intake та тестові листи потребують окремого погодження. Перевірка v0.5 уже підтвердила фактичне отримання одного листа; у v0.5.1 повторних листів не надсилати.
