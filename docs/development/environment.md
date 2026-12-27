# Development і Preview: змінні середовища

Використовуємо наявні `yours-in-story/yours-in-story-dev` та Supabase `uqdrvwcthcksoplqmdji` (eu-central-1). Production не активуємо.

| Назва | Вимога | Таємність / використання |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Для публічних SSR/browser-клієнтів і перевірки зв’язку | Публічна; уже налаштована в Development і Preview |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Для публічних клієнтів | Публічна `sb_publishable_…`; legacy `ANON_KEY` не потрібен |
| `SUPABASE_URL` | Необов’язковий серверний alias | Якщо вказаний — має збігатися з публічним URL; інакше використовується `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_SECRET_KEY` | Для привілейованого API заявок та аудиту дозволів | **Секретна**; додати з Supabase API Keys у Vercel Development і Preview. Не підміняти publishable key |
| `RATE_LIMIT_SECRET` | Для ввімкненого API | **Секретна**; випадкова, мінімум 32 символи; налаштована через Vercel API без виведення значення |
| `FORMSPREE_ENDPOINT` | Для ввімкненого API | Серверна конфігурація, не секрет; чинний endpoint власника |
| `REQUESTS_ENABLED` | Захисний перемикач | `false` до підтвердження міграцій і прав; відсутність теж означає вимкнення |
| `APP_ENV` | Рекомендована | `development` локально/Development, `preview` для Preview; production intake додатково заблокований у коді |

Публічна Supabase-конфігурація не надає права запису/читання заявок. Для майбутнього Supabase Auth створено окремі browser та SSR-клієнти; входу й сесійного UI у v0.5 немає. Типи БД виведені з міграцій, а не з фактичних даних.

### Додати серверний ключ

У [Supabase API Keys](https://supabase.com/dashboard/project/uqdrvwcthcksoplqmdji/settings/api-keys) скопіювати secret key. У [Vercel Environment Variables](https://vercel.com/yours-in-story/yours-in-story-dev/settings/environment-variables) натиснути **Add Environment Variable**, вказати нову назву `SUPABASE_SECRET_KEY`, вставити значення й вибрати **Development** та **Preview**. Наявні `NEXT_PUBLIC_SUPABASE_URL` і `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` залишити без змін. Секрет не надсилати в чат і не додавати до Git.

## Безпечна runtime-перевірка

Після Vercel CLI login і прив’язки до існуючого проєкту не відкривати `.env.local`. Перевіряти змінні через процес із налаштуваннями Vercel:

```powershell
. ./scripts/use-node.ps1
npx vercel@latest env run --environment development --scope yours-in-story -- npm run verify:connection
npx vercel@latest env run --environment preview --scope yours-in-story -- npm run verify:connection
```

Попередні резервні копії `.env.local` збережено в `.vercel/backups`; подальших автоматичних змін файлу не робимо. Власник заповнює відсутні секрети самостійно. `REQUESTS_ENABLED` залишається `false` до підтвердження міграцій і доступів. `.env.local`, `.vercel` і резервні копії ігноруються Git. Звіти містять лише назви змінних і результати перевірок; не запускати debug/verbose із секретами.

Код 2 перевірки означає неповну конфігурацію/непідтверджені міграції. Відсутність серверного ключа не повинна ламати build; API повертає безпечний 503. До ввімкнення заявок потрібна вся перевірка нижче.

## Hosted Supabase: процедура міграції

Перед плануванням наступних міграцій або звіркою схеми прочитати [інвентар зовнішньої DEV-інфраструктури](../infrastructure/supabase-dev.md): адміністратор створив `pg_cron`, `yis_ops.*` і `yis-dev-health` через SQL Editor. Не видаляти, не відтворювати й не змінювати їх без окремого погодження; cron job не переносити до Production. Цей інвентар не є новою міграцією або дозволом на `db pull`/оновлення migration history.

Перевірено 2026-12-20: після окремого погодження власника застосовано обидві міграції через CLI (`db push --remote=uqdrvwcthcksoplqmdji --skip-vault --dry-run --yes`, потім та сама команда без dry-run). Історія local/remote збігається. Development/Preview runtime-перевірки проходять: усі 8 значень аудиту `true`, публічний доступ до таблиць заборонений. Приймання заявок залишається вимкненим; запис заявки/email ще не перевірено.

Окреме виправлення `20261219231519_restrict_auto_rls_execute.sql` погоджено й застосовано після dry-run 2026-12-20. EXECUTE на `public.rls_auto_enable()` відкликано у PUBLIC/anon/authenticated; власник postgres має EXECUTE, event trigger залишається активним. Security Advisor повертає порожній список WARN/ERROR. Локальний PostgreSQL-тест перевіряє також автоматичне ввімкнення RLS після відкликання прав.

CLI створив UTC-версію `20261219231519`, яка сортується перед раніше застосованою 12-значною `202612200002`. Тому використано `--include-all --skip-vault`; dry-run підтвердив рівно один новий файл. Історія всіх трьох міграцій local/remote збігається, старі застосовані файли не перейменовувалися.

2026-12-27 власник явно погодив [точний план тесту й відновлення](hosted-verification.md), і його виконано: одна заявка/згода, повтор без дублювання, отримано один лист, фото локальне. Статус сповіщення `failed` попри доставку; повторних надсилань не робили. Погоджені записи й новий увімкнений Preview видалені; початковий Preview повертає 503. Спільний `REQUESTS_ENABLED=false` у Development/Preview залишався незмінним; після очищення обидві runtime-перевірки знову мають 8/8 доступів. Зміна project env не вимикає старе immutable deployment — тому видалено саме нове тестове розгортання. Дозвіл стосувався однієї завершеної операції; для наступного hosted-тесту потрібне нове конкретне погодження. Локальні автоматичні тести зі штучними адаптерами не звертаються до hosted intake.

1. У [SQL Editor dev-проєкту](https://supabase.com/dashboard/project/uqdrvwcthcksoplqmdji/sql/new) перевірити `select to_regclass('public.requests'), to_regprocedure('public.verify_request_security()');`. Не читати реальні заявки.
2. Якщо база порожня — підготувати показ обох міграцій `supabase/migrations/202612190001_requests.sql` і `202612200002_access_boundary.sql`, отримати окреме погодження, потім dry-run і застосування. Якщо таблиці вже є — спочатку звірити схему та історію, не запускати CREATE TABLE повторно й не видаляти дані.
3. Виконати `select public.verify_request_security();`: усі 8 значень мають бути `true`. Ніколи не вимикати RLS для виправлення помилки.
4. Додати `SUPABASE_SECRET_KEY` у [Vercel env](https://vercel.com/yours-in-story/yours-in-story-dev/settings/environment-variables) лише для Development і Preview. Не вставляти значення в чат.
5. Запустити обидві runtime-перевірки через `vercel env run`. Публічні ролі мають отримувати відмову доступу, а service_role — пройти аудит.
6. Лише після окремого погодження виконати deployment-scoped hosted-тест за наведеним планом; очищення потребує погодження точних синтетичних записів. Спільні Development/Preview прапорці й Production не вмикати.

Перша міграція атомарно зберігає заявку й згоду та обмежує частоту; друга явно задає schema/table/function GRANT, три restrictive deny-політики для anon/authenticated і server-only аудит. Server role має BYPASSRLS; публічні клієнти не отримують привілейований ключ.

## DEV checkpoint 2026-12-27

Четверту погоджену міграцію `20261227112303_notification_outcomes.sql` застосовано лише до `uqdrvwcthcksoplqmdji`; local/remote 4/4, Development/Preview 8/8, Advisor без WARN/ERROR. `REQUESTS_ENABLED=false` в обох середовищах. Нових змінних чи секретів не додано; Production не змінено. [Докази та відновлення](notification-migration-verification.md).

## Release hosting checkpoint

PR #3 restored automatic Production from main at 7ca8d0554442f9b0df8a87df192cffcd6e142b75. Vercel is primary hosting, intake remains disabled. Supabase uqdrvwcthcksoplqmdji is still DEV; no separate Production database or full Staging isolation exists. Separation is deferred until before customer data/commercial launch/payments: [backlog](../product/backlog.md). Do not create develop, change settings or add credentials in response to this documentation.
