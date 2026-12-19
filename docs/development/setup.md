# Підключення dev / Preview

## Передумови

Власник створює безкоштовні акаунти Supabase та Vercel. Авторизацію й погодження умов виконує власник. Паролі, ключі й платіжні дані не надсилати в чат і не комітити.

## Supabase

1. Створити новий dev-проєкт у доступному регіоні ЄС. Не використовувати реальні заявки.
2. Застосувати `supabase/migrations/202612190001_requests.sql` через SQL Editor або CLI один раз у порожньому проєкті.
3. Додати серверні `SUPABASE_URL` та `SUPABASE_SECRET_KEY`: secret key або legacy service-role key; publishable/anon не підходить.
4. Створити окремий випадковий `RATE_LIMIT_SECRET` мінімум 32 символи. Локально: `node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"`. Не зберігати результат у документації.
5. Перевірити заборону доступу для anon/authenticated. Лише після цього `REQUESTS_ENABLED=true`.

## Vercel

1. Підключити GitHub-репозиторій. Framework: Next.js, root: корінь, Node: 24.x; install: `npm ci`, build: `npm run build`.
2. Вимкнути production deployments або обрати окрему невикористовувану production-гілку до рішення про запуск. Не змінювати GitHub Pages/main.
3. Для Preview додати серверні змінні з `.env.example`; `APP_ENV=preview`. База — dev, `FORMSPREE_ENDPOINT` — наявний endpoint власника.
4. Задеплоїти `feat/nextjs-foundation`, перевірити URL. Увімкнути доступний Deployment Protection. `noindex` не є контролем доступу.
5. Надіслати синтетичну заявку. Зіставити ID у відповіді, `requests`, `consents` та Formspree/email. Перевірити повтор операції та відсутність дубля.
6. Записати URL і фактичні результати в workbench/PR; видалити тестові записи та пошту після перевірки.

Поки акаунти не підключені, Preview та наскрізна доставка не вважаються перевіреними.

## Локальне середовище

Node встановлено у `%LOCALAPPDATA%/YoursInStory/runtime/`, системний Node не видаляється. `. ./scripts/use-node.ps1` підключає runtime для поточного термінала. На новому комп’ютері встановити версію із `.nvmrc`. VS Code містить задачі запуску й перевірок.

Гілку та PR опубліковано через підключений GitHub. Для звичайного `git push` із цього комп’ютера власнику ще потрібно авторизувати GitHub у VS Code/Git Credential Manager. Токени в конфігурацію репозиторію не додавати. Тег `v0.4` поки локальний; після налаштування авторизації його можна опублікувати командою `git push origin v0.4`.

CI не отримує серверні ключі; база перевіряється через PGlite, email — через імітації. Provider-тести виконуються окремо із синтетичними даними.

Поточний зовнішній блокер: GitHub Actions не запускає runner через блокування акаунта з питання білінгу. Власник має розв’язати це в GitHub; після зміни стану перезапустити workflow. Не вважати червону перевірку результатом запуску тестів.

Довідка: [Next.js](https://nextjs.org/docs/app/getting-started/installation), [Vercel environments](https://vercel.com/docs/deployments/environments), [request headers](https://vercel.com/docs/headers/request-headers), [Supabase functions](https://supabase.com/docs/guides/database/functions).
