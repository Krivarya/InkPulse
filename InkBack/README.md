# InkPulse — Backend API

ASP.NET Core 9 + Entity Framework Core + MySQL (Pomelo)



## Быстрый старт

### 1. Требования
- .NET 9 SDK
- MySQL 8.x (или MariaDB 10.6+)

### 2. Настройка

Отредактируй `appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Port=3306;Database=inkpulse;User=root;Password=<твой_пароль>;"
},
"Jwt": {
  "Secret": "<минимум 32 случайных символа>"
}
```

### 3. Установка зависимостей и миграции

```bash
# Восстановить пакеты
dotnet restore

# Создать миграцию (первый раз)
dotnet ef migrations add MyMigration

# Применить миграцию (создаст БД и таблицы)
dotnet ef database update
```

> При каждом запуске приложение автоматически применяет `MigrateAsync()`,
> поэтому в production миграции применяются без ручного вызова `dotnet ef`.

### 4. Запуск

```bash
dotnet run
# API слушает на http://localhost:5000
```

---

## Структура БД

| Таблица        | Назначение                          |
|----------------|-------------------------------------|
| `users`        | Аккаунты (User / TattooMaster / Designer) |
| `profiles`     | Профили (описание, контакты)        |
| `images`       | Фотографии в профиле (base64)       |
| `reviews`      | Отзывы с оценкой                    |
| `refresh_tokens` | JWT refresh token rotation        |

---

## Эндпоинты

### Auth
| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth/register` | Регистрация |
| POST | `/auth/login` | Вход |
| POST | `/auth/refresh` | Обновить access token |

**Тело `/auth/register`:**
```json
{
  "name": "Иван",
  "email": "ivan@example.com",
  "password": "secret123",
  "accountType": 0
}
```
`accountType`: `0` = User, `1` = TattooMaster, `2` = Designer

**Ответ (все auth эндпоинты):**
```json
{
  "accessToken": "eyJ...",
  "refreshToken": "base64string",
  "user": { "id": 1, "name": "Иван", ... }
}
```

---

### Users
| Метод | Путь | Auth | Описание |
|-------|------|------|----------|
| GET | `/users` | — | Все пользователи |
| GET | `/users/masters` | — | Тату-мастера |
| GET | `/users/designers` | — | Дизайнеры |
| GET | `/users/{id}` | — | Пользователь по id |
| GET | `/users/me` | ✅ | Текущий пользователь |

---

### Profiles
| Метод | Путь | Auth | Описание |
|-------|------|------|----------|
| GET | `/profiles/{userId}` | — | Профиль пользователя |
| PUT | `/profiles/me` | ✅ | Обновить свой профиль |
| POST | `/profiles/me/images` | ✅ | Добавить фото |
| DELETE | `/profiles/me/images/{imageId}` | ✅ | Удалить фото |

**Тело PUT `/profiles/me`:**
```json
{
  "description": "Тату-мастер с 5-летним стажем",
  "contacts": "Telegram: @master_ivan\nТел: +7 999 123-45-67"
}
```

**Тело POST `/profiles/me/images`:**
```json
{
  "base64Data": "data:image/jpeg;base64,/9j/4AAQ...",
  "mimeType": "image/jpeg"
}
```

---

### Reviews
| Метод | Путь | Auth | Описание |
|-------|------|------|----------|
| GET | `/reviews/user/{userId}` | — | Отзывы о пользователе |
| POST | `/reviews` | ✅ | Оставить отзыв |

**Тело POST `/reviews`:**
```json
{
  "targetUserId": 5,
  "rating": 5,
  "text": "Отличная работа!"
}
```

---

## Авторизация запросов

Добавляй заголовок:
```
Authorization: Bearer <accessToken>
```

---

## Картинки — рекомендации

На фронте перед отправкой сжимать:
```js
const canvas = document.createElement('canvas');
// resize до максимум 1280px по большей стороне
// canvas.toDataURL('image/jpeg', 0.75)
```
Сервер принимает до **50 MB** на запрос.
Для курсового оптимально: до 300–500 KB на картинку после сжатия.
