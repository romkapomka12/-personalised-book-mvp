# Roadmap

| Версія | Результат | Стан |
| --- | --- | --- |
| v0.3 | Email MVP | Завершено |
| v0.4 | Formspree + Google Sheets, локальні фото | Доставку підтверджено власником; тег v0.4 |
| v0.5 | Foundation & Migration: Next.js, API, Supabase, Vercel Preview, CI | PR №1 merged, hosted-сценарій перевірено |
| v0.5.1 | Stabilization & Release | Функціонально завершено: PR №2/№3 merged, CI main SUCCESS, автоматичний Production на 7ca8d05; intake вимкнений; стан тегів у release closure |
| v0.6 | Story Engine / Studio | PR 1 merged (#5); PR 2 Wizard/локальна чернетка реалізовано в #6, очікує review власника; Workspace/Reader — наступні погоджувані PR |
| v0.7 | Character Studio | Після v0.6 |
| v0.8 | Book Editor & Preview | Після v0.7 |
| v0.8.5 | Professional UI/UX + Unslop | Окремий спринт |
| v0.9 | Print Engine & Checkout | Заплановано |
| v1.0 | Commercial MVP | Заплановано |
| v1.1 | Realistic 3D Preview | Заплановано |
| v1.2 | Love Story | Заплановано |
| v1.3 | Family Memories | Заплановано |
| v1.4 | Creator Studio & Credits | Заплановано |
| v2.0 | International POD | Заплановано |

## v0.6 — етапи Story Engine

| Підверсія | Завдання |
| --- | --- |
| v0.6.0 | Проєктування архітектури та контрактів |
| v0.6.1 | Модель даних книги |
| v0.6.2 | Mock Story Provider |
| v0.6.3 | Створення проєкту книги |
| v0.6.4 | Генерація структурованої історії |
| v0.6.5 | Редактор тексту сторінок |
| v0.6.6 | Збереження та повторне відкриття |
| v0.6.7 | Версії текстів, облік операцій і витрат |
| v0.6.8 | Підготовка адаптера реального ШІ API |
| v0.6.9 | Інтеграційні тести та перевірка результату |

Початковий порядок погоджено власником 2026-12-27; поточну демо-реалізацію Studio v0.6.0 уточнено окремим планом чотирьох послідовних PR у `workbench/v060-studio/plan.md`. Story Engine із Template/Mock Provider уже merged, Wizard і локальна чернетка — у PR #6. Облік платних генерацій, реальні AI API та хмарні проєкти залишаються майбутніми етапами, а не частиною поточної демо-версії. Production Studio закрита серверною перевіркою.

Авторизацію й кабінет плануємо окремо після v0.5. Серверні фото, AI, Workflows, платежі та PDF ще не реалізовані. Ручне виготовлення книг — окремий операційний процес, а не старе визначення v0.5.

Поточний checklist і checkpoint: `workbench/v060-studio/`; завершена стабілізація зберігається в `workbench/v051-stabilization/`. Цей файл описує напрям і не замінює список виконання. Зберігаємо Next.js/Vercel/Supabase/GitHub без VPS/Python/Redis/платного CI; кожна наступна функція — окрема гілка та перевірений PR у main.

## Deferred release safeguards

[Development / Staging / Production Environment Separation](backlog.md) is Backlog / Deferred, required before real customer data, commercial launch and live payments. See [release closure](../development/release-closure.md) and [existing Story Engine materials](story-engine-inventory.md). No develop branch, extra Supabase project, paid AI or new architecture implemented here.
