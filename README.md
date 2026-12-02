# eКнигосвіт — Frontend

Клієнтська частина вебзастосунку електронної бібліотеки та каталогу книг (наскрізний проєкт з дисципліни «WEB-технології та WEB-дизайн», тема №24).

## Посилання на розгорнуте середовище
* **Вебзастосунок (Vercel):** [https://practic-lake.vercel.app](https://practic-lake.vercel.app)
* **Серверне API (Render):** [https://eknygosvit-backend.onrender.com](https://eknygosvit-backend.onrender.com)
* **Swagger документація:** [https://eknygosvit-backend.onrender.com/api-docs](https://eknygosvit-backend.onrender.com/api-docs)

## Технологічний стек
* **Бібліотека та мова:** React, TypeScript
* **Збірка та маршрутизація:** Vite, React Router
* **Управління станом:** React Context API (`AuthContext`)
* **Стилізація:** модульний CSS / стандартні стилі компонентів

## Основний функціонал
* Перегляд каталогу книг з фільтрацією за категоріями та пошуком за назвою чи автором.
* Реєстрація та вхід користувачів із збереженням JWT-сесії.
* Оформлення книг на особисту полицю та їх повернення.
* Панель керування каталогом (додавання, редагування та видалення книг).

## Локальний запуск
1. Встановити залежності:
   ```bash
   npm install