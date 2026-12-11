# Розгортання

Сайт не потребує backend, ключів або змінних оточення.

Для Cloudflare Pages використовуйте корінь цього репозиторію, команду `npm run build` і каталог результату `dist`. Каталог `dist` генерується й не комітиться. Для локального перегляду використовуйте `npm run dev`.

Перед комітом:

```sh
npm run check
git status --short
git diff --cached
```

У публічний репозиторій входять `site`, `materials`, `scripts`, `tests`, `docs`, `README.md`, `package.json` та `.gitignore`. Не додавайте прошивку, секрети або локальні нотатки. `.gitignore` не прибирає вже відстежувані файли: переглядайте staged diff.

Ім’я автора, Git remote, видимість GitHub-репозиторію та публікація Cloudflare Pages керуються власником окремо. Цей проєкт не виконує push чи deploy автоматично.
