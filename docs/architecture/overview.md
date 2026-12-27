# Архітектура v0.5

## Реалізована основа

Next.js App Router у корені репозиторію; React-компонент форми; строгий TypeScript; Tailwind; React Hook Form + Zod. Українські тексти винесені в модулі контенту. Серверний адаптер Supabase та окремий адаптер Formspree.

```text
Browser -> POST /api/requests -> validation -> PostgreSQL transaction
                                             | requests + consents + rate counter
                                             v
                                    claim email notification -> Formspree
```

Фото — винятково браузерний object URL. Воно не має поля у серверній схемі; невідомі поля відхиляються. Стара HTML/CSS/JS реалізація залишається для чинного main/GitHub Pages; Next.js читає `src/app`, а не `index.html`.

## Контракт API

`POST /api/requests`, `Content-Type: application/json`, `Idempotency-Key: <UUID>`.

Поля: `email` (до 254), `parentName` (необов’язково, до 100), `childName` (1–60), `childAge` (ціле 3–8), `bookLanguage` (`uk|en`), `bookTheme` (`space|forest|dinosaurs`), `childInterests` (необов’язково, до 500), `privacyConsent: true`, `company: ""` (honeypot). Тіло запиту до 8192 байт, включно з потоковими запитами без Content-Length.

Успіх: HTTP 200, `{ "requestId": "<UUID>", "notification": "accepted|unknown|failed|pending|sending|sent" }`. Лише після підтвердження транзакції. `sent` — legacy, а accepted не означає delivered. Публічного читання заявок немає.

Помилки: 400 — дані/ключ/JSON; 403 — сторонній Origin; 409 — ключ зі зміненими даними; 413 — завелике тіло; 415 — формат; 429 — ліміт із `Retry-After: 900`; 503 — база/налаштування недоступні. Відповіді не кешуються й не містять введених персональних даних.

Ключ зберігається у вкладці після неоднозначної мережевої помилки до успішної відповіді. Зміна даних після такої помилки дає конфлікт, а не другу заявку. Перезавантаження не відновлює операцію; повторювати слід у тій самій вкладці або звернутися до власника.

## Доставка email

Повторна спроба може атомарно забрати лише `pending`-сповіщення. v0.5.1 розрізняє provider accepted, явну відмову failed та unknown outcome; зависле sending потребує ручної перевірки. Автоматичних повторів фінальних/невідомих станів немає. [Контракт, безпечна діагностика та локальна SQL-пропозиція](notification-outcomes.md). Нова міграція ще не застосована hosted; intake вимкнений.

Немає гарантії exactly-once доставки зовнішньої пошти або фонового автоматичного відновлення. Збережена заявка є джерелом істини. Власник перевіряє статуси в Dashboard.

## Майбутнє

Тимчасовий мінімальний лендінг погоджено й реалізовано; фінальний брендований дизайн відкладено. Browser/SSR Supabase-клієнти підготовлено для майбутнього Auth. Авторизація, кабінет, серверне файлове сховище, AI, Workflows, платежі й PDF ще не реалізовані.
