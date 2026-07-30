# Сладкая лавка

Production-ready интернет-магазин корпоративных подарочных наборов со сладостями из 90-х.

Стек: **Next.js 15 · TypeScript · Tailwind CSS · Prisma · PostgreSQL · NextAuth · Server Actions**

## Возможности

- Каталог (19 товаров), поиск, фильтры, сортировка
- Карточка товара, корзина, оформление заказа (физлица / юрлица)
- Квиз-подбор подарка и конструктор наборов
- Корпоративные заявки, email- и Telegram-уведомления
- PDF-счета для юрлиц
- Личный кабинет и админ-панель (товары, заказы, заявки, блог, аналитика, Excel-экспорт)

## Быстрый старт

### 1. Требования

- Node.js 20+
- PostgreSQL 16+
- (опционально) Docker для БД

### 2. Установка

```bash
cd sladkaya-lavka
npm install
cp .env.example .env
```

Заполните `.env` (минимум `DATABASE_URL`, `NEXTAUTH_SECRET`, `AUTH_SECRET`).

### 3. База данных

**Вариант A — Docker:**

```bash
docker compose up -d
```

В `.env` по умолчанию:

```
DATABASE_URL="postgresql://sladkaya:sladkaya@localhost:5432/sladkaya_lavka?schema=public"
```

**Вариант B — локальный PostgreSQL:** создайте пользователя/БД и укажите `DATABASE_URL`.

Затем:

```bash
npm run db:setup
```

Скрипт применит схему и заполнит демо-данные (19 товаров, FAQ, отзывы, блог, админ).

### 4. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Учётные данные админа

| Поле | Значение |
|------|----------|
| Email | `admin@sladkaya-lavka.ru` |
| Пароль | `Admin123!` |
| Админка | [http://localhost:3000/admin](http://localhost:3000/admin) |

## Переменные окружения

| Переменная | Назначение |
|------------|------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | URL сайта (`http://localhost:3000`) |
| `NEXTAUTH_SECRET` / `AUTH_SECRET` | Секрет сессий (одинаковые длинные строки) |
| `ADMIN_EMAIL` | Куда слать письма о заказах |
| `SMTP_*` | SMTP для email |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Telegram-уведомления |
| `COMPANY_*` | Реквизиты для PDF-счетов |

Секреты храните только в `.env`, не коммитьте.

## Структура проекта

```
prisma/           # schema + seed
src/
  actions/        # Server Actions (заказы, каталог, админ, заявки)
  app/            # страницы App Router + API
  components/     # UI, layout, admin
  lib/            # auth, prisma, email, telegram, pdf
  store/          # zustand-корзина
public/           # uploads, invoices, exports
```

## Основные маршруты

| URL | Описание |
|-----|----------|
| `/` | Главная |
| `/catalog` | Каталог |
| `/product/[slug]` | Карточка товара |
| `/cart`, `/checkout` | Корзина и оформление |
| `/quiz` | Подбор подарка |
| `/konstruktor` | Конструктор набора |
| `/corporate` | B2B и быстрая заявка |
| `/account` | Личный кабинет |
| `/admin` | Админ-панель |

## Конфигуратор корпоративных подарков

Страница: `/configurator` (также `/quiz` → редирект).

1. Пройдите 8 шагов wizard
2. Посмотрите рекомендации и бюджет
3. Оставьте контакты для КП

## Telegram-бот для заявок

Каждый, кто открыл бота и нажал `/start`, подписывается на уведомления и может смотреть заявки.

Команды:
- `/start` — подписка
- `/leads` — входящие заявки
- `/new` — только новые
- `/stats` — статистика
- `/stop` — отписка

Локально (без HTTPS):

```bash
npm run telegram:poll
```

На VPS с HTTPS:

```bash
# WEBHOOK_BASE_URL=https://your-domain.ru
npm run telegram:webhook
```

Подписчики хранятся в таблице `TelegramSubscriber`. Уведомления о новых заявках уходят всем активным подписчикам.

## Уведомления

1. Письмо на `ADMIN_EMAIL` (если настроен SMTP; иначе лог в консоль)
2. Сообщение в Telegram (если заданы токен и chat id)
3. Для юрлиц — PDF-счёт в `public/invoices/`

## Деплой на VPS

1. Установите Node.js 20+, PostgreSQL, nginx (reverse proxy)
2. Скопируйте проект, создайте `.env` с прод-секретами
3. `npm ci && npm run db:setup && npm run build`
4. Запуск: `npm start` или PM2: `pm2 start npm --name sladkaya -- start`
5. Пробросьте `public/uploads` и `public/invoices` (или мигрируйте на S3 — см. `src/lib/storage.ts`)
6. HTTPS через Let's Encrypt + nginx

Пример nginx:

```nginx
server {
  server_name sladkaya-lavka.ru;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## Скрипты

```bash
npm run dev          # разработка
npm run build        # production build
npm run start        # production server
npm run db:generate  # prisma generate
npm run db:push      # применить схему
npm run db:seed      # демо-данные
npm run db:setup     # push + seed
```

## Лицензия

Частный проект для компании «Сладкая лавка».
