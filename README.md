# Insight Medicine

Сайт патоморфологического проекта: главная, курсы, статьи, гисто-библиотека (альбом препаратов), клуб — и админ-панель для наполнения контентом без правки кода.

## Структура репозитория

```
index.html        — публичный сайт (статика, деплой на Netlify)
config.js         — адрес backend API для фронтенда
admin/index.html  — админ-панель (тоже статика, деплой на Netlify /admin)
assets/club/      — фото клуба (WebP, готовятся scripts/optimize_club_photos.py)
assets/library/   — фото препаратов гисто-библиотеки (WebP, scripts/optimize_library_photos.py)
backend/          — REST API на Node.js/Express (деплой на Render)
backend/supabase_schema.sql — SQL-схема для Supabase (Postgres)
```

## 1. База данных — Supabase

1. Создайте проект на [supabase.com](https://supabase.com).
2. В **SQL Editor** выполните содержимое [`backend/supabase_schema.sql`](backend/supabase_schema.sql) — создаст таблицы `courses`, `articles`, `slides`, `users`, `favorites` и включит для них RLS (защиту от прямого доступа с публичным ключом). Если база уже создана раньше, выполните только блок «ЗАЩИТА ДАННЫХ (RLS)» в конце файла.
3. В **Storage** создайте публичный bucket с именем `media` (для картинок статей и препаратов).
4. В **Project Settings → API** скопируйте `Project URL` и `service_role` ключ (секретный!) — понадобятся backend'у.

## 2. Backend — Render

1. Задеплойте папку `backend/` как отдельный Web Service на [render.com](https://render.com) (можно через `backend/render.yaml` — Blueprint).
2. Переменные окружения (Render → Environment):
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — из Supabase
   - `SUPABASE_BUCKET` = `media`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` — логин для входа в админку
   - `JWT_SECRET` — длинная случайная строка (Render может сгенерировать сам)
   - `FRONTEND_ORIGIN` — домены вашего сайта на Netlify через запятую, например
     `https://insight-medicine.netlify.app,https://admin--insight-medicine.netlify.app`
3. Build command: `npm install`, Start command: `npm start`.
4. После деплоя проверьте `https://<ваш-backend>.onrender.com/health` → `{"status":"ok"}`.

Локальный запуск backend:
```bash
cd backend
cp .env.example .env   # заполнить значениями
npm install
npm run dev
```

## 3. Frontend — Netlify

1. Деплойте корень репозитория как есть (статика, publish directory = `/`).
2. В [`config.js`](config.js) впишите адрес вашего backend на Render в `PRODUCTION_API`:
   ```js
   var PRODUCTION_API = 'https://insight-medicine-backend.onrender.com';
   ```
   Пока он пустой, опубликованный сайт показывает встроенный контент и скрывает вход и регистрацию; на localhost используется `http://localhost:4000`.
3. Сайт работает и без backend (со статичным демо-контентом из `index.html`) — как только backend доступен, курсы/статьи/препараты подгружаются с сервера автоматически.

## 4. Админ-панель

Откройте `/admin/index.html` на задеплоенном сайте (или локально). При первом входе:
1. Укажите адрес backend API.
2. Войдите под `ADMIN_EMAIL` / `ADMIN_PASSWORD`, заданными в переменных окружения backend.
3. Добавляйте/редактируйте/удаляйте курсы, статьи и препараты гисто-библиотеки, загружайте изображения — изменения сразу видны на публичном сайте.

## 5. Фото клуба

Фото занятий хранятся в `assets/club/` в WebP двух размеров: `<slug>-640.webp` (превью) и `<slug>-1600.webp` (просмотр).
Подготовить их из исходных JPEG (уменьшение + удаление EXIF/GPS):

```bash
pip install pillow
python scripts/optimize_club_photos.py "C:\путь\к\папке\с\фото"
```

Список фото, подписи и этапы — массив `CLUB_PHOTOS` в `index.html`. Чтобы добавить фото: положите WebP в `assets/club/`, добавьте строку в `CLUB_PHOTOS` (и в `PHOTOS` скрипта, если готовите через него).

## 6. Фото препаратов гисто-библиотеки

Реальные препараты (фото под микроскопом) лежат в `assets/library/` в двух размерах: `<slug>-480.webp` (карточка) и `<slug>-1600.webp` (просмотр).
Исходные JPEG держите в `incoming/` (папка не попадает в git) и готовьте так:

```bash
python scripts/optimize_library_photos.py "incoming\zhezde"
```

Карточки описаны массивом `LIB_SLIDES` в `index.html`: название, раздел меню (`category` должен совпадать с `data-cat` пункта слева) и список фото — от малого увеличения к большому. Чтобы добавить препарат: подготовьте WebP, добавьте файл в `PHOTOS` скрипта и строку в `LIB_SLIDES`.

## 7. Контакты, заявки и команда

Контакты и команда задаются в самом начале скрипта в `index.html` — в объектах `CONTACTS` и `TEAM`.
Пустая строка — пункт не показывается. Из `CONTACTS` строятся подвал, страница «Контакты» (`#contact`)
и кнопки формы заявки:

- `whatsapp` заполнен — кнопка «Отправить в WhatsApp» открывает чат с готовым текстом заявки;
- `telegram` заполнен — кнопка «Написать в Telegram» копирует текст и открывает чат;
- `email` заполнен — кнопка «Отправить на email» открывает письмо с готовым текстом.

Кнопки «Оставить заявку», «Запросить программу», «Вступить в клуб» ведут на эту форму и сами выбирают тему.
Пока массив `TEAM` пуст, блок команды на странице «О нас» скрыт.

## 8. Значки, установка на телефон и 404

- `assets/icons/` — значок сайта (SVG и PNG 48/192/512, для iPhone — `apple-touch-icon.png`).
- `manifest.webmanifest` — название и значок, когда сайт добавляют на главный экран телефона.
- `404.html` — страница «Такой страницы нет» со ссылкой на главную (GitHub Pages показывает её для неверных адресов).

## API вкратце

**Админка** (роль `admin`, вход по `ADMIN_EMAIL`/`ADMIN_PASSWORD` из env):
- `POST /api/auth/login` — вход администратора, возвращает JWT
- `GET /api/courses` / `/api/articles` / `/api/slides` — публичный список (только опубликованное)
- `GET /api/<entity>/all` — весь список (требует admin-токен)
- `POST /api/<entity>`, `PUT /api/<entity>/:id`, `DELETE /api/<entity>/:id` — требуют admin-токен
- `POST /api/upload` — загрузка изображения в Supabase Storage (требует admin-токен), поле формы `file`

**Личный кабинет посетителей** (роль `user`, регистрация прямо на сайте):
- `POST /api/users/register` — регистрация `{name, email, password}` → `{token, user}`
- `POST /api/users/login` — вход `{email, password}` → `{token, user}`
- `GET /api/users/me` / `PUT /api/users/me` — профиль (требует user-токен)
- `GET /api/favorites` — избранные курсы/статьи/препараты пользователя
- `POST /api/favorites` — добавить `{entity_type: 'course'|'article'|'slide', entity_id}`
- `DELETE /api/favorites/:entityType/:entityId` — убрать из избранного
