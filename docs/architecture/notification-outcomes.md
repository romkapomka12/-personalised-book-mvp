# v0.5.1 — результати email-сповіщення

Підтверджений факт v0.5: Formspree доставив один лист, а база містила `failed`. Старий адаптер мав AbortSignal.timeout(8000), не читав body і кидав загальну помилку для всіх non-2xx; сервіс будь-який exception перетворював на failed. Деталі помилки не збереглися. Тому доведено проблему класифікації; конкретний історичний timeout, мережеву помилку чи HTTP-статус встановити не можна. Тривалість ~8.43s лише узгоджується з timeout.

| Результат адаптера | Умова | Значення |
| --- | --- | --- |
| accepted | HTTP 2xx | Провайдер прийняв операцію; доставки у скриньку це не доводить |
| failed | HTTP 4xx, крім 408 | Явна відмова; 429 також відмова через ліміт |
| unknown | Timeout/abort/network, 408, 5xx, несподіваний статус/exception | Провайдер міг уже прийняти операцію |

429 описаний у [лімітах Formspree](https://help.formspree.io/articles/form-and-project-settings/system-limits); 5xx/transport класифіковані консервативно як невідомий результат. Timeout залишається 8s. Redirect не пересилає персональні дані на інший endpoint. Body провайдера не читається й не логується; HTTP-прийняття не залежить від JSON-декодування. `sent` підтримується лише як старе позначення provider acceptance, без перейменування історичних рядків.

Транзакція requests/consents лишається джерелом істини. Лише атомарний перехід pending → sending дозволяє одну спробу email. Повтор із тим самим ключем не надсилає повідомлення для accepted/failed/unknown/sending/sent. Crash після claim залишає sending для ручної перевірки; не можна безпечно відновити зовнішнє відправлення автоматично. Formspree-idempotency не додається й exactly-once доставки не обіцяється.

Помилка claim дає HTTP 200 для вже збереженої заявки та notification=unknown без надсилання. Помилка запису фінального статусу теж дає unknown, навіть коли HTTP acceptance відома: durable state невідомий, база може лишатися sending або вже містити фінальний стан. Окремі події accepted та status_update_unknown дозволяють це розрізнити. Пізній finish не може переписати вже завершений стан.

Логи: JSON allowlist `correlation_id` (ID заявки), `provider`, `duration_ms`, `http_status`, `error_category`, `timeout`, `operation_status`. Zod відкидає додаткові поля та недопустимі значення. Немає email/імен/фото/назв/blob URL/body/ключів/headers/повного Formspree URL/raw response/raw exception. Недоступний diagnostic writer не ламає збережену заявку. Тести перевіряють це на синтетичних чутливих значеннях.

## Міграція — лише пропозиція

`supabase/migrations/20261227112303_notification_outcomes.sql` створена CLI. Додає accepted/unknown у CHECK без переписування існуючих даних; оновлює finish RPC, зберігаючи legacy sent; відхиляє NULL/невалідні статуси й завершення не-sending рядків. Явно повторює service_role GRANT та заборону browser access; наявні restrictive RLS-політики, schema grants та yis_ops/cron не змінює.

Перевірено локально через PGlite. **Не застосовано hosted**, migration history не змінено. Перед застосуванням потрібні показ SQL, явне погодження, read-only звірка remote head/history, dry-run з рівно цією міграцією і контроль доступів після погодженого застосування. До цього intake лишається false. Див. [порядок міграцій](../development/environment.md) і [DEV inventory](../infrastructure/supabase-dev.md).
