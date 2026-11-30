# Diana Bloom — сайт цветочного магазина + админ-панель

Публичный каталог, оформление заказа и серверная админ-панель на Node.js.
Данные хранятся в Supabase (Postgres + Storage) либо в локальном JSON-файле для разработки.

## Структура

```
diana-bloom/
  index.html          публичный сайт
  styles.css
  app.js              каталог, фильтры, оформление заказа
  admin/              админ-панель (index.html, admin.css, admin.js)
  server/
    index.js          HTTP-сервер и API
    db.js             Supabase REST / локальный JSON-драйвер
    auth.js           пароли (scrypt), сессии, rate limit
    store.js          бизнес-логика товаров, категорий, заказов
  migrations/001_init.sql
  assets/             логотип, фото, загрузки
```

## Быстрый старт (локально, без Supabase)

Требуется Node.js 20.6+ (для `--env-file`).

```powershell
Copy-Item .env.example .env
# задайте ADMIN_PASSWORD в .env
node --env-file=.env server/index.js
```

- Сайт: http://localhost:8090/
- Админка: http://localhost:8090/admin (пароль из `ADMIN_PASSWORD`)

Локальные данные: `server/data/db.json`, загруженные фото: `assets/uploads/`.
При первом запуске локально демо-каталог из 5 букетов создаётся автоматически (флаг `seeded_local`).
Этот режим только для разработки — не используйте его в продакшене.

## Подключение Supabase

1. Создайте проект на https://supabase.com.
2. В SQL Editor выполните `migrations/001_init.sql` (таблицы, RLS, триггеры, bucket `product-images`).
3. В Storage создайте публичный bucket `product-images` (SQL уже создаёт его).
4. Заполните `.env`:
   - `SUPABASE_URL` — URL проекта;
   - `SUPABASE_SERVICE_ROLE_KEY` — service role key (только на сервере, не в браузере);
   - `SUPABASE_BUCKET=product-images`;
   - `ADMIN_PASSWORD` — задаётся один раз при первом запуске.
5. Запустите сервер так же: `node --env-file=.env server/index.js`.

При первом запуске с `ADMIN_PASSWORD` создаётся хеш пароля администратора.
Пароль хранится только как scrypt-хеш; plaintext нигде не сохраняется.

## API

Публичные:
- `GET /api/catalog` — категории и опубликованные товары;
- `POST /api/orders` — оформление заказа (`customer_name`, `phone`, `items[]`).

Административные (cookie-сессия, роль `admin`):
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`;
- `GET /api/admin/stats`, `GET/PUT /api/admin/settings`;
- `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id`;
- `POST /api/admin/products/:id/image` (multipart, JPG/PNG/WEBP до 5 МБ);
- `GET/POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/:id`;
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`.

## Эксплуатация

- `PORT` — порт (по умолчанию 8090).
- `COOKIE_SECURE=1` при работе за HTTPS.
- После смены пароля в панели все сессии завершаются.
- Service Role Key не должен попадать в клиентский код и репозиторий.
- Для статического хостинга без Node API недоступен: сайт нужно обслуживать этим сервером (или reverse proxy на него).