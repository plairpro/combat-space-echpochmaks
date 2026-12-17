# Боевые Космические Эчпочмаки

Браузерная PvP-арена для большого экрана. Игроки входят по QR-коду с телефона, выбирают аватар или делают селфи, задают имя и расположение камня, ножниц и бумаги. Бойцы сражаются автоматически.

[Открыть работающую арену](https://combat-space-echpochmaks.timurfazullin.chatgpt.site/)

## Состав проекта

- `index.js` — интерфейс, физика, API и встроенные медиафайлы.
- `0000_arena.sql` — схема базы D1.
- `wrangler.toml` — конфигурация Cloudflare Worker.
- `set-join-url.py` — замена QR-кода для своего адреса.

## Запуск

Нужны Node.js, npm и аккаунт Cloudflare.

```bash
npm install
npx wrangler login
npx wrangler d1 create echpochmaks
```

Укажите полученный `database_id` в `wrangler.toml`. Затем примените миграцию и запустите Worker.

```bash
npx wrangler d1 migrations apply echpochmaks --local
npm run dev
```

Для публикации примените миграцию к удалённой базе и выполните `npm run deploy`.

```bash
npx wrangler d1 migrations apply echpochmaks --remote
npm run deploy
```

QR-код в исходнике ведёт на работающую арену по ссылке выше. Для другого адреса установите Python-пакет `qrcode` и обновите код после получения адреса Worker.

```bash
python3 -m pip install qrcode
python3 set-join-url.py https://YOUR-WORKER.workers.dev/
```

Проверка синтаксиса и основных маршрутов доступна командой `npm run check`. Для камеры нужен защищённый контекст HTTPS или localhost. Браузер может потребовать первое нажатие для включения звука.
