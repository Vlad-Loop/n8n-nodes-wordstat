---
title: "API Вордстата |"
source: "https://yandex.ru/support2/wordstat/ru/content/api-wordstat"
author:
published:
created: 2025-11-25
description: "API позволяет получать данные Вордстата в формате, удобном для автоматической обработки. В настоящее время поддерживается формат JSON. Взаимодействие с API орга"
tags:
  - "clippings"
---
- [Ограничения использования](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#ogranicheniya-ispolzovaniya)
- [Как подключиться к API Вордстата](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#kak-podklyuchitsya-k-api-vordstata)
	- [Шаг 1. Авторизуйтесь с Яндекс ID](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#shag-1-avtorizujtes-s-yandeks-id)
	- [Шаг 2. Получите OAuth-токен](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#OAuth)
	- [Шаг 3. Зарегистрируйте идентификатор](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#ClientId)
	- [Шаг 4. Подайте заявку на доступ к API](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#access-request)

API позволяет получать данные Вордстата в формате, удобном для автоматической обработки. В настоящее время поддерживается формат JSON. Взаимодействие с API организовано по протоколу HTTPS. Адрес для отправки запросов к API: `https://api.wordstat.yandex.net`.

Для доступа к API необходимо:

1. [Получить](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#OAuth) OAuth-токен.
2. [Зарегистрировать](https://yandex.ru/support2/wordstat/ru/content/ru/content/api-wordstat#ClientId) идентификатор `ClientId`.
3. Передавать токен с каждым запросом в HTTP-заголовке Authorization: `Authorization: Bearer <OAuth-токен>`.

## Ограничения использования

Доступ к API ограничен квотой. Есть два вида квоты:

- общая квота на весь API. В случае если она превышена, вы получите HTTP-ответ с кодом `503 Service unavailable, try again later`;
- персональная квота, привязанная к OAuth-приложению, с ограничениями:
	- на число запросов в секунду (старайтесь не задавать много запросов одновременно, чтобы не перегружать сервис). По умолчанию — 10 запросов в секунду;
	- на число запросов в сутки. По умолчанию — 1 000 запросов в сутки.
	В случае превышения квоты вы получите HTTP-ответ с кодом `429 Quota limit exceeded, try again later.  Time to refill: N seconds`. В ответе будет оценка времени, когда снова можно будет обращаться к API.

## Как подключиться к API Вордстата

### Шаг 1. Авторизуйтесь с Яндекс ID

1. Если у вас нет логина на Яндексе — зарегистрируйте [аккаунт Яндекс ID](https://passport.yandex.ru/auth/reg/portal).
2. Авторизуйтесь с [Яндекс ID](https://passport.yandex.ru/auth).

### Шаг 2. Получите OAuth-токен

Cоздайте приложение и получите токен:

1. [Откройте](https://oauth.yandex.ru/client/new/id) страницу создания приложений.
2. Выберите **Для доступа к API или отладки** и нажмите **Перейти к созданию**.
	![api-redirect-uri.png](https://yandex.ru/support2/wordstat/ru/content/docs-assets/support-wordstat/rev/r17825785/ru/_assets/api-redirect-uri.png)
3. Заполните **Общие данные**.
4. В разделе **Доступ к данным** выберите **Использование API Вордстата**.
	![api-access-to-data.png](https://yandex.ru/support2/wordstat/ru/content/docs-assets/support-wordstat/rev/r17825785/ru/_assets/api-access-to-data.png)
5. Нажмите **Создать приложение**.

### Шаг 3. Зарегистрируйте идентификатор

На странице созданного приложения найдите идентификатор `ClientId`.

![api-client-id.png](https://yandex.ru/support2/wordstat/ru/content/docs-assets/support-wordstat/rev/r17825785/ru/_assets/api-client-id.png)

### Шаг 4. Подайте заявку на доступ к API

Для подключения к API обратитесь в поддержку Яндекс Директа и сообщите свой логин и идентификатор `ClientId`.

Заявка на подключение