# SweetFlow · Telegram Mini App

Мини-приложение для Telegram WebApp, которое помогает кондитерам вести учёт заказов, считать прибыль и следить за статистикой прямо в мессенджере.

## Возможности
- авторизация по `initData` через Telegram WebApp API и Telegraf-бот;
- ведение заказов с фото, себестоимостью, ценой продажи и автоматическим расчётом прибыли;
- фильтры по периоду, категориям и поиску по клиенту/названию;
- загрузка изображений (до 5 МБ) с хранением в `backend/uploads`;
- дашборд со сводными метриками, графиком прибыли и разбивкой по категориям;
- адаптивный “juicy” дизайн под мобильный экран внутри Telegram.

## Технологии
- **Frontend:** React + Vite (TypeScript), Recharts, кастомный хук для Telegram WebApp.
- **Backend:** Node.js, Express, Multer, JSON Web Token, Telegram bot на Telegraf.
- **База:** SQLite + Prisma ORM.
- **Инфраструктура:** npm workspaces, единые команды `dev/build/start`.

## Структура репозитория
```
.
├── backend/          # Express API, Prisma, Telegraf бот
│   ├── prisma/       # схема и миграции
│   └── src/          # TypeScript исходники
├── frontend/         # Vite + React SPA (Telegram Mini App)
└── README.md
```

## Быстрый старт
1. Установите зависимости (установятся и для workspace-пакетов):
   ```bash
   npm install
   ```
2. Скопируйте `.env.example` в `.env` и заполните значения:
   ```
   BOT_TOKEN=123456:telegram-bot
   TOKEN_SECRET=случайная_строка_для_JWT
   WEBAPP_URL=https://<ваш-публичный-url>/
   PORT=4000
   DATABASE_URL="file:./dev.db"
   UPLOAD_DIR=uploads
   ```
   > `DATABASE_URL` указывает на файл SQLite внутри `backend`. Если хотите хранить его в другом месте, измените путь.
3. Примените схему БД и создайте файл `dev.db`:
   ```bash
   npm run prisma:migrate --workspace backend
   ```
4. Запустите режим разработки (Express на `4000`, Vite на `5173` с прокси `/api`):
   ```bash
   npm run dev
   ```
5. Продакшен-сборка и запуск готового бандла:
   ```bash
   npm run build
   npm start
   ```
   Backend соберётся в `backend/dist` и начнёт раздавать статический фронтенд из `frontend/dist` плюс API/бота.

### Полезные команды
- `npm run prisma:studio --workspace backend` — открыть Prisma Studio.
- `npm run lint` — запустить ESLint для фронтенда.
- `npm run dev --workspace backend` / `frontend` — запустить отдельную часть.

## Настройка Telegram-бота
1. Создайте бота через [@BotFather](https://t.me/BotFather) и сохраните `BOT_TOKEN`.
2. В BotFather выполните:
   - `/setdomain` → укажите публичный URL, на котором доступен backend (обычно ngrok).
   - `/setmenubutton` → `web_app` → задайте текст кнопки и `WEBAPP_URL` (например, `https://<ngrok>/` или боевой домен).
   - `/setcommands` (по желанию) → добавьте `/start`.
3. При разработке используйте туннель (`ngrok http 4000`, `Cloudflared` и т.п.) и вставьте HTTPS‑URL в `WEBAPP_URL`, чтобы Telegram мог открыть мини-приложение.
4. В Telegram откройте вашего бота, нажмите `/start` — бот отправит кнопку «Открыть мини-приложение кондитера» с `web_app`.

## API (коротко)
- `POST /api/auth/telegram` — проверка `initData`, создание пользователя, выдача JWT.
- `GET/POST/PUT/DELETE /api/orders` — CRUD заказов текущего пользователя с фильтрами `from`, `to`, `category`, `search`.
- `POST /api/upload` — загрузка одного изображения (мультимедиа хранится в `/uploads`).
- `GET /api/stats` — суммарные показатели, таймсерия и разбивка по категориям.

Все маршруты (кроме `/health` и `/api/auth/telegram`) требуют заголовка `Authorization: Bearer <token>`, полученного из Telegram авторизации.

## Примечания
- Файлы с загрузками (`backend/uploads`) и SQLite база (`backend/dev.db`) игнорируются в Git — создаются автоматически.
- При работе в Telegram Mini App приложение расширяет WebView (`tg.expand()`), реагирует на смену темы и использует `MainButton`/`showPopup` для ключевых действий.
- Если открыть фронтенд вне Telegram, пользователь увидит уведомление, что Mini App нужно запускать внутри мессенджера.

Удачной работы и сладких заказов! 🍰
