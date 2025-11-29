# n8n-nodes-wordstat

<div align="center">

[🇺🇸 English](https://github.com/Vlad-Loop/n8n-nodes-wordstat/blob/master/README.md) | 🇷🇺 Русский

</div>

[![npm version](https://img.shields.io/npm/v/n8n-nodes-wordstat.svg)](https://www.npmjs.com/package/n8n-nodes-wordstat)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Кастомная нода для n8n, которая позволяет работать с API Яндекс Вордстат.

![Wordstat node](https://raw.githubusercontent.com/Vlad-Loop/n8n-nodes-wordstat/master/screenshots/screen-1.png)

**Почему появилась данная нода:** Яндекс Вордстат — это мощный инструмент для исследования ключевых слов и анализа поисковых запросов. Данная кастомная нода позволяет интегрировать данные Вордстата напрямую в рабочие процессы n8n, обеспечивая автоматизацию задач по исследованию ключевых слов, анализу рынка и SEO-оптимизации.

## 🌟 Поддерживаемые возможности

- **Get Regions Tree** - Получение дерева регионов
- **Top Requests** - Получение популярных запросов
- **Dynamics** - Получение динамики запросов
- **Regions** - Получение статистики по регионам
- **User Info** - Получение информации о пользователе (лимиты)

## 📦 Быстрая установка

### Через Community Nodes (рекомендуется)

1. Откройте n8n
2. Перейдите в **Settings** > **Community Nodes**
3. Нажмите **Install**
4. Введите `n8n-nodes-wordstat`
5. Нажмите **Install**

### Через локальную разработку / запуск

1. Скачайте репозиторий
2. В репозитории выполните следующие команды:
```bash
npm install
npm run build
npm link
```

3. В поднятом локально n8n:
```bash
npm i -g n8n # если ещё не установлен

# Если ещё никогда не запускали n8n на своей системе - запустите командой "n8n"
# Это создаст папку .n8n в домашней директории

cd ~/.n8n
mkdir custom && cd custom
npm init -y
npm link n8n-nodes-wordstat

# Запустить n8n
n8n
```

## 🔑 Настройка

1. Получите доступ к [API Яндекс Вордстат](https://yandex.com/support2/wordstat/ru/content/api-wordstat)
2. Получите OAuth токен Яндекса на [Яндекс OAuth](https://yandex.ru/dev/oauth/)
3. В n8n создайте credential типа **Wordstat API**
4. Введите ваш OAuth токен
5. Убедитесь, что у вас есть доступ к API Яндекс Вордстат

## 📚 Документация

- [Документация API Яндекс Вордстат](https://yandex.com/support2/wordstat/ru/content/api-structure)
- [Как получить доступ к API Яндекс Вордстат](https://yandex.com/support2/wordstat/ru/content/api-wordstat)
- [Яндекс OAuth](https://yandex.ru/dev/oauth/)
- [Получение токена OAuth вручную](https://yandex.ru/dev/id/doc/ru/tokens/debug-token)
- [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/)

## ⚠️ Дисклаймер

> [!WARNING]
> Это хобби-проект, который не претендует на стабильность. Используйте на свой страх и риск. Автор не несет ответственности за любые проблемы, связанные с использованием данной ноды.

### Требования безопасности:
- Никогда не публикуйте OAuth токен в открытом доступе
- Используйте HTTPS для всех API запросов
- Регулярно проверяйте логи на предмет подозрительной активности
- Убедитесь, что ваша деятельность соответствует применимым законам

## 🤝 Вклад в проект

Вклад приветствуется! Смотрите [code of conduct](https://github.com/Vlad-Loop/n8n-nodes-wordstat/blob/master/CODE_OF_CONDUCT.md) для правил поведения.

1. Форкните репозиторий
2. Создайте ветку для ваших изменений
3. Внесите изменения и протестируйте их
4. Создайте Pull Request

## 💬 Поддержка и связь

- **Автор**: https://t.me/vlad_loop
- **Issues**: [GitHub Issues](https://github.com/Vlad-Loop/n8n-nodes-wordstat/issues)
- **Community Nodes**: [n8n Community](https://community.n8n.io/)

## 📄 Лицензия

MIT License - см. [LICENSE](https://github.com/Vlad-Loop/n8n-nodes-wordstat/blob/master/LICENSE) для подробностей.
