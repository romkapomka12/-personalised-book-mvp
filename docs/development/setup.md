# Hosted dev: підключення і перевірка

## Існуюча інфраструктура

| Сервіс | Ідентифікатор | Стан |
| --- | --- | --- |
| Vercel | `yours-in-story/yours-in-story-dev` | Локально прив’язано; Next.js, root `.`, Node 24.x |
| Supabase | `uqdrvwcthcksoplqmdji` | Free, eu-central-1; Data API/Auth відповідають |
| GitHub | `romkapomka12/-personalised-book-mvp` | Draft PR №1; main/GitHub Pages залишаються |

Не створювати повторних проєктів, не змінювати тарифи, не запускати Production Deployment.

## CLI

Використовуємо зафіксований Node/npm і Supabase CLI у devDependencies. Hosted dev обрано власником, Docker не потрібен. `supabase/config.toml` — локальна конфігурація CLI, а не підтверджений знімок hosted Auth/Storage-настроювань. Сам факт наявності файлу не дозволяє запускати config push.

Власник виконує у власному терміналі:

```powershell
. ./scripts/use-node.ps1
npx supabase login
```

Агент після підтвердження входу виконує `npx supabase link --project-ref uqdrvwcthcksoplqmdji`, перевіряє метадані та історію без читання клієнтських записів. Link не застосовує міграції. `supabase/.temp` та `.branches` ігноруються Git.

Плагін встановлено командою `npx plugins add supabase-community/supabase-plugin --target codex --yes`. Для завантаження MCP перезапустити Codex і сказати: «Продовжуй v0.5: перевір Supabase uqdrvwcthcksoplqmdji, PR №1 залиш Draft». Перший MCP-виклик може вимагати OAuth-входу в браузері.

## Runtime-конфігурація

Не переглядати `.env.local`. Не друкувати секрети. Власник заповнює відсутній ключ у Vercel/локальному середовищі самостійно. [Повна таблиця змінних](environment.md).

```powershell
npx vercel@latest env run --environment development --scope yours-in-story -- npm run verify:connection
npx vercel@latest env run --environment preview --scope yours-in-story -- npm run verify:connection
```

Перевірка не відкриває env-файли: використовує змінні процесу та повертає лише назви й статуси. Код 2 означає неповну конфігурацію або непідтверджену hosted-схему. Для увімкнення заявок потрібні всі 8 результатів аудиту й відмова публічному клієнту; відсутність серверного ключа не ламає build.

## Hosted-зміни

Перед db pull/push, migration repair/history update, config push або function deploy показати конкретний план/SQL/diff і дочекатися окремого погодження. Якщо потрібний `db pull`, пояснити, що він створює baseline та запис у hosted migration history. Спочатку dry-run, де він підтримується. Не використовувати `--yes` як заміну погодженню.

Порожній dev-проєкт має отримати наявні міграції заявок, а не демонстраційну загальнодоступну таблицю. Якщо міграції вже застосовано власником, спочатку звірити схему й історію; не повторювати CREATE TABLE та не видаляти дані. Правки до hosted-схеми — окреме погодження.

## Preview

Конфігурація репозиторію: Next.js, install `npm ci`, build `npm run build`, output `.next`, Node 24.x. `.vercelignore` виключає env-файли й локальні службові дані. CLI deployment має бути явно `--environment preview`, ніколи `--prod`.

До перевірки міграцій API залишається вимкненим. Повний наскрізний тест включає одну синтетичну заявку, ID, consent, повтор без дубля та email. Не вважати прийняття Formspree доказом отримання листа в inbox.

GitHub Actions відновлено 2026-12-27 після виправлення способу оплати власником. Run 52103388137 attempt 2 успішний на 4c2493b; billing більше не активний блокер. Перед merge потрібен успіх Application checks для поточного head PR і локальний verify:full. CI лишається у GitHub Actions; [процес перевірки](testing.md).

Довідка: [Next.js quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), [SSR clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), [Vercel env](https://vercel.com/docs/cli/env).
