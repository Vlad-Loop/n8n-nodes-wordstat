# Паттерны реализации n8n Custom Node
## Шаблон и спецификация для будущих реализаций

Этот документ описывает основные паттерны и архитектурные решения для создания custom n8n node.

---

## 📋 Оглавление

1. [Структура проекта](#структура-проекта)
2. [Credentials (Учетные данные)](#credentials-учетные-данные)
3. [Основной Node класс](#основной-node-класс)
4. [Generic Functions](#generic-functions)
5. [Конфигурация проекта](#конфигурация-проекта)
6. [Best Practices](#best-practices)
7. [Типичные паттерны](#типичные-паттерны)

---

## Структура проекта

### Основная файловая структура

```
project-root/
├── credentials/
│   ├── YourApi.credentials.ts    # Определение credentials
│   └── your-icon.svg              # Иконка для credentials
├── nodes/
│   ├── YourNode/
│   │   ├── YourNode.node.ts      # Основной класс ноды
│   │   ├── GenericFunctions.ts   # Вспомогательные функции для API
│   │   └── your-icon.svg         # Иконка для ноды
│   └── shared/
│       └── Disclaimers.ts        # Общие компоненты UI (опционально)
├── dist/                          # Скомпилированные файлы
├── package.json                   # Конфигурация пакета
├── tsconfig.json                  # Конфигурация TypeScript
├── gulpfile.js                    # Задачи для копирования иконок
└── README.md                      # Документация
```

### Ключевые файлы конфигурации

#### `package.json`

```json
{
  "name": "n8n-nodes-your-integration",
  "version": "1.0.0",
  "description": "n8n custom node for Your Integration",
  "keywords": [
    "n8n-community-node-package",
    "n8n",
    "your-keywords"
  ],
  "license": "MIT",
  "main": "index.js",
  "scripts": {
    "build": "tsc && gulp build:icons",
    "dev": "tsc --watch",
    "format": "prettier nodes credentials --write",
    "lint": "eslint 'nodes/**/*.ts' 'credentials/**/*.ts' package.json",
    "lintfix": "eslint 'nodes/**/*.ts' 'credentials/**/*.ts' package.json --fix",
    "prepublishOnly": "npm run build && npm run lint"
  },
  "files": [
    "dist"
  ],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": [
      "dist/credentials/YourApi.credentials.js"
    ],
    "nodes": [
      "dist/nodes/YourNode/YourNode.node.js"
    ]
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@typescript-eslint/parser": "^6.13.0",
    "eslint": "^8.54.0",
    "eslint-plugin-n8n-nodes-base": "^1.16.0",
    "gulp": "^4.0.2",
    "n8n-workflow": "^1.19.0",
    "prettier": "^3.1.0",
    "typescript": "^5.3.0"
  },
  "peerDependencies": {
    "n8n-workflow": "*"
  },
  "dependencies": {
    "n8n-core": "^1.19.0"
  }
}
```

**Ключевые моменты:**
- Секция `n8n` указывает на скомпилированные файлы в `dist/`
- `n8nNodesApiVersion: 1` - версия API n8n
- `files: ["dist"]` - публикуется только dist директория

---

## Credentials (Учетные данные)

### Структура Credentials класса

**Файл:** `credentials/YourApi.credentials.ts`

```typescript
import {
    ICredentialTestRequest,
    ICredentialType,
    INodeProperties,
    Icon,
} from 'n8n-workflow';

export class YourApi implements ICredentialType {
    name = 'yourApi';
    displayName = 'Your API';
    documentationUrl = 'https://api.yourservice.com/docs';
    icon: Icon = 'file:your-icon.svg';
    
    properties: INodeProperties[] = [
        {
            displayName: 'Access Token',
            name: 'accessToken',
            type: 'string',
            typeOptions: { password: true },
            default: '',
            description: 'Get your access token from the API settings',
        },
        {
            displayName: 'Base URL',
            name: 'baseUrl',
            type: 'string',
            default: 'https://api.yourservice.com',
            description: 'Base URL for API requests',
        },
        {
            displayName: 'Notice or Warning',
            name: 'notice',
            type: 'notice',
            default: '',
        },
    ];

    test: ICredentialTestRequest = {
        request: {
            baseURL: '={{$credentials.baseUrl}}',
            url: '/test-endpoint',
            headers: {
                'Authorization': 'Bearer {{$credentials.accessToken}}',
            },
        },
    };
}
```

### Типы полей в properties

| Тип | Описание | Пример использования |
|-----|----------|----------------------|
| `string` | Текстовое поле | API ключи, URL |
| `number` | Числовое поле | Порты, таймауты |
| `boolean` | Чекбокс | Флаги включения/выключения |
| `options` | Выпадающий список | Выбор региона, метода |
| `notice` | Информационное сообщение | Предупреждения, инструкции |
| `collection` | Группа дополнительных полей | Опциональные параметры |

### typeOptions для полей

```typescript
{
    displayName: 'Secret Key',
    name: 'secretKey',
    type: 'string',
    typeOptions: { 
        password: true  // Скрывает ввод (для паролей, ключей)
    },
    default: '',
}
```

### Тестирование credentials

Метод `test` автоматически проверяет credentials при их сохранении:

```typescript
test: ICredentialTestRequest = {
    request: {
        baseURL: '={{$credentials.baseUrl}}/api{{$credentials.apiVersion}}',
        url: '/verify',
        method: 'GET',
        headers: {
            'Authorization': 'Bearer {{$credentials.accessToken}}',
        },
    },
};
```

**Паттерн:** Используйте выражения n8n для доступа к полям credentials через `={{$credentials.fieldName}}`

---

## Основной Node класс

### Структура Node класса

**Файл:** `nodes/YourNode/YourNode.node.ts`

```typescript
import {
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    NodeOperationError,
} from 'n8n-workflow';

import { yourApiRequest } from './GenericFunctions';

export class YourNode implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Your Node',
        name: 'yourNode',
        icon: 'file:your-icon.svg',
        group: ['transform'],
        version: 1,
        subtitle: '={{$parameter["operation"]}}',
        description: 'Interact with Your API',
        defaults: {
            name: 'Your Node',
        },
        inputs: ['main'],
        outputs: ['main'],
        credentials: [
            {
                name: 'yourApi',
                required: true,
            },
        ],
        properties: [
            // Определение UI параметров
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        // Логика выполнения
    }
}
```

### Description метаданные

| Поле | Описание | Пример |
|------|----------|--------|
| `displayName` | Имя ноды в UI | `'Telegram Stars'` |
| `name` | Внутреннее имя (camelCase) | `'telegramStars'` |
| `icon` | Путь к иконке | `'file:icon.svg'` или `'fa:telegram'` |
| `group` | Категория ноды | `['transform']`, `['input']`, `['output']` |
| `version` | Версия ноды | `1` |
| `subtitle` | Динамический подзаголовок | `'={{$parameter["operation"]}}'` |
| `inputs` | Входящие подключения | `['main']` |
| `outputs` | Исходящие подключения | `['main']` |
| `credentials` | Связанные credentials | `[{ name: 'yourApi', required: true }]` |

### Properties - Определение параметров UI

#### Базовый паттерн: Операции (operations)

```typescript
properties: [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
            {
                name: 'Get User',
                value: 'getUser',
                description: 'Retrieve user information',
                action: 'Get a user',
            },
            {
                name: 'Create User',
                value: 'createUser',
                description: 'Create a new user',
                action: 'Create a user',
            },
        ],
        default: 'getUser',
    },
    // Поля специфичные для операций с displayOptions
]
```

#### Условное отображение полей (displayOptions)

```typescript
{
    displayName: 'User ID',
    name: 'userId',
    type: 'string',
    required: true,
    displayOptions: {
        show: {
            operation: ['getUser', 'updateUser'],  // Показывать только для этих операций
        },
    },
    default: '',
    description: 'The ID of the user',
}
```

**Паттерн:** Поля с `displayOptions` отображаются только при соответствующих условиях.

#### Collection - Дополнительные поля

```typescript
{
    displayName: 'Additional Fields',
    name: 'additionalFields',
    type: 'collection',
    placeholder: 'Add Field',
    default: {},
    displayOptions: {
        show: {
            operation: ['createUser'],
        },
    },
    options: [
        {
            displayName: 'Email',
            name: 'email',
            type: 'string',
            default: '',
            description: 'User email address',
        },
        {
            displayName: 'Phone',
            name: 'phone',
            type: 'string',
            default: '',
            description: 'User phone number',
        },
    ],
}
```

**Паттерн:** Используйте `collection` для группировки опциональных параметров.

#### Notice - Уведомления и предупреждения

```typescript
{
    displayName: '<b>Important!</b><br/>This operation is irreversible.',
    name: 'warningNotice',
    type: 'notice',
    default: '',
}
```

**Паттерн:** Поля типа `notice` поддерживают HTML для форматирования важных сообщений.

### Метод execute() - Логика выполнения

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    const operation = this.getNodeParameter('operation', 0) as string;

    for (let i = 0; i < items.length; i++) {
        try {
            let responseData;

            if (operation === 'getUser') {
                const userId = this.getNodeParameter('userId', i) as string;
                const additionalFields = this.getNodeParameter('additionalFields', i, {}) as {
                    [key: string]: any;
                };

                const body: any = {
                    user_id: userId,
                };

                // Добавление дополнительных полей
                Object.keys(additionalFields).forEach((key) => {
                    if (additionalFields[key] !== '' && additionalFields[key] !== 0) {
                        body[key] = additionalFields[key];
                    }
                });

                responseData = await yourApiRequest.call(this, 'GET', '/users', body);
                
            } else if (operation === 'createUser') {
                // Логика для другой операции
            }

            const executionData = this.helpers.constructExecutionMetaData(
                this.helpers.returnJsonArray(responseData as any),
                { itemData: { item: i } },
            );
            returnData.push(...executionData);
            
        } catch (error) {
            if (this.continueOnFail()) {
                const executionData = this.helpers.constructExecutionMetaData(
                    this.helpers.returnJsonArray({ error: (error as Error).message }),
                    { itemData: { item: i } },
                );
                returnData.push(...executionData);
                continue;
            }
            throw error;
        }
    }

    return [returnData];
}
```

### Ключевые методы execute()

| Метод | Описание | Пример |
|-------|----------|--------|
| `this.getInputData()` | Получить входящие данные | `const items = this.getInputData()` |
| `this.getNodeParameter(name, index)` | Получить значение параметра | `this.getNodeParameter('userId', i)` |
| `this.continueOnFail()` | Проверка флага продолжения при ошибке | Обработка в catch блоке |
| `this.helpers.returnJsonArray(data)` | Преобразовать данные в массив | Форматирование ответа |
| `this.helpers.constructExecutionMetaData()` | Добавить метаданные выполнения | Связывание данных с элементом |

### Паттерны обработки параметров

#### 1. Получение обязательных параметров

```typescript
const userId = this.getNodeParameter('userId', i) as string;
const title = this.getNodeParameter('title', i) as string;
```

#### 2. Получение опциональных параметров (с default значением)

```typescript
const additionalFields = this.getNodeParameter('additionalFields', i, {}) as {
    [key: string]: any;
};
```

#### 3. Валидация параметров

```typescript
if (!userId || userId.trim() === '') {
    throw new NodeOperationError(
        this.getNode(),
        'User ID is required',
        { itemIndex: i },
    );
}

if (amount <= 0) {
    throw new NodeOperationError(
        this.getNode(),
        'Amount must be a positive number',
        { itemIndex: i },
    );
}
```

**Паттерн:** Всегда валидируйте критичные параметры перед выполнением API запросов.

#### 4. Построение тела запроса

```typescript
const body: any = {
    required_field: requiredValue,
};

// Добавление дополнительных полей только если они заполнены
Object.keys(additionalFields).forEach((key) => {
    if (additionalFields[key] !== '' && additionalFields[key] !== 0) {
        body[key] = additionalFields[key];
    }
});
```

**Паттерн:** Фильтруйте пустые значения перед отправкой в API.

---

## Generic Functions

### Структура файла GenericFunctions.ts

**Файл:** `nodes/YourNode/GenericFunctions.ts`

```typescript
import { 
    IDataObject, 
    IHttpRequestMethods, 
    IExecuteFunctions, 
    IHookFunctions, 
    ILoadOptionsFunctions, 
    NodeApiError 
} from 'n8n-workflow';

export async function yourApiRequest(
    this: IHookFunctions | IExecuteFunctions | ILoadOptionsFunctions,
    method: IHttpRequestMethods,
    endpoint: string,
    body: IDataObject = {},
    query: IDataObject = {},
): Promise<any> {
    const credentials = await this.getCredentials('yourApi');

    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${credentials.accessToken}`,
        },
        body,
        qs: query,
        uri: `${credentials.baseUrl}/${endpoint}`,
        json: true,
    };

    try {
        const response = await this.helpers.request(options);
        
        // Проверка на ошибки в ответе
        if (response.ok === false) {
            throw new NodeApiError(this.getNode(), {
                message: response.description || 'API request failed',
                description: response.description,
            });
        }
        
        return response.result || response;
    } catch (error) {
        throw new NodeApiError(this.getNode(), error as any);
    }
}
```

### Паттерны для Generic Functions

#### 1. Базовая функция запроса

```typescript
export async function apiRequest(
    this: IHookFunctions | IExecuteFunctions | ILoadOptionsFunctions,
    method: IHttpRequestMethods,
    endpoint: string,
    body: IDataObject = {},
    query: IDataObject = {},
): Promise<any>
```

**Сигнатура:**
- `this` - контекст выполнения n8n
- `method` - HTTP метод ('GET', 'POST', 'PUT', 'DELETE' и т.д.)
- `endpoint` - относительный путь к ресурсу
- `body` - тело запроса (для POST, PUT)
- `query` - query параметры

#### 2. Получение credentials

```typescript
const credentials = await this.getCredentials('yourApi');
```

**Паттерн:** Credentials доступны через имя, указанное в node description.

#### 3. Построение опций запроса

```typescript
const options = {
    method,
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${credentials.accessToken}`,
        // Дополнительные заголовки
    },
    body,
    qs: query,   // Query string параметры
    uri: `${credentials.baseUrl}/${endpoint}`,
    json: true,  // Автоматическая сериализация/десериализация JSON
};
```

#### 4. Обработка ошибок API

```typescript
try {
    const response = await this.helpers.request(options);
    
    // Проверка структуры ответа API
    if (response.ok === false || response.error) {
        throw new NodeApiError(this.getNode(), {
            message: response.error?.message || 'Request failed',
            description: response.error?.description,
            httpCode: response.error?.code,
        });
    }
    
    return response.data || response.result || response;
} catch (error) {
    // Обертка всех ошибок в NodeApiError
    throw new NodeApiError(this.getNode(), error as any);
}
```

**Паттерн:** Всегда оборачивайте ошибки в `NodeApiError` для корректного отображения в n8n UI.

#### 5. Пагинация

```typescript
export async function getAllItems(
    this: IExecuteFunctions | ILoadOptionsFunctions,
    endpoint: string,
    propertyName: string,
): Promise<any> {
    const returnData: IDataObject[] = [];
    let responseData;
    let page = 1;

    do {
        responseData = await yourApiRequest.call(
            this,
            'GET',
            endpoint,
            {},
            { page, limit: 100 },
        );
        
        returnData.push(...(responseData[propertyName] as IDataObject[]));
        page++;
        
    } while (responseData.hasMore === true);

    return returnData;
}
```

**Паттерн:** Создавайте отдельные функции для операций с пагинацией.

---

## Конфигурация проекта

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2019",
    "module": "commonjs",
    "lib": ["ES2019"],
    "moduleResolution": "node",
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": [
    "nodes/**/*",
    "credentials/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist"
  ]
}
```

**Важно:**
- `target: ES2019` - совместимость с n8n
- `outDir: ./dist` - компиляция в dist директорию
- `declaration: true` - генерация .d.ts файлов

### gulpfile.js - Копирование иконок

```javascript
const gulp = require('gulp');

gulp.task('build:icons', function () {
    return gulp.src(['nodes/**/*.svg', 'credentials/**/*.svg'])
        .pipe(gulp.dest('dist'));
});
```

**Паттерн:** SVG иконки должны быть скопированы в dist вместе с JS файлами.

### .npmignore

```
# Исходные файлы
nodes/
credentials/
*.ts
tsconfig.json
gulpfile.js

# Dev файлы
.editorconfig
.eslintrc.js
.prettierrc

# Остальное
node_modules/
.git/
.DS_Store
screenshots/
```

**Паттерн:** Публикуется только `dist/` директория.

---

## Best Practices

### 1. Именование

| Элемент | Соглашение | Пример |
|---------|------------|--------|
| Credentials класс | PascalCase + Api | `TelegramStarsApi` |
| Credentials name | camelCase + Api | `telegramStarsApi` |
| Node класс | PascalCase | `TelegramStars` |
| Node name | camelCase | `telegramStars` |
| Operations | camelCase | `sendInvoice`, `getUser` |
| Properties name | camelCase / snake_case (API style) | `userId`, `chat_id` |

### 2. Обработка ошибок

```typescript
// ✅ ПРАВИЛЬНО
try {
    responseData = await apiRequest.call(this, 'POST', '/endpoint', body);
} catch (error) {
    if (this.continueOnFail()) {
        const executionData = this.helpers.constructExecutionMetaData(
            this.helpers.returnJsonArray({ error: (error as Error).message }),
            { itemData: { item: i } },
        );
        returnData.push(...executionData);
        continue;
    }
    throw error;
}

// ❌ НЕПРАВИЛЬНО - игнорирование ошибок
try {
    responseData = await apiRequest.call(this, 'POST', '/endpoint', body);
} catch (error) {
    // Пустой catch
}
```

### 3. Валидация данных

```typescript
// ✅ ПРАВИЛЬНО - валидация перед использованием
if (!userId || userId.trim() === '') {
    throw new NodeOperationError(
        this.getNode(),
        'User ID is required',
        { itemIndex: i },
    );
}

// ✅ ПРАВИЛЬНО - валидация типов
if (typeof amount !== 'number' || amount <= 0) {
    throw new NodeOperationError(
        this.getNode(),
        'Amount must be a positive number',
        { itemIndex: i },
    );
}
```

### 4. Работа с API

```typescript
// ✅ ПРАВИЛЬНО - использование typed переменных
const body: any = {
    user_id: userId,
    amount: Math.floor(amount), // Приведение к integer если нужно
};

// ✅ ПРАВИЛЬНО - фильтрация пустых значений
Object.keys(additionalFields).forEach((key) => {
    if (additionalFields[key] !== '' && additionalFields[key] !== 0) {
        body[key] = additionalFields[key];
    }
});
```

### 5. Metadata для выходных данных

```typescript
// ✅ ПРАВИЛЬНО - всегда добавляйте metadata
const executionData = this.helpers.constructExecutionMetaData(
    this.helpers.returnJsonArray(responseData as any),
    { itemData: { item: i } },
);
returnData.push(...executionData);

// ❌ НЕПРАВИЛЬНО - прямое добавление без metadata
returnData.push({ json: responseData });
```

### 6. Документация полей

```typescript
// ✅ ПРАВИЛЬНО - подробное описание
{
    displayName: 'Chat ID',
    name: 'chatId',
    type: 'string',
    required: true,
    default: '',
    description: 'Unique identifier for the target chat or username of the target channel (in the format @channelusername)',
}

// ❌ НЕПРАВИЛЬНО - неинформативное описание
{
    displayName: 'Chat ID',
    name: 'chatId',
    type: 'string',
    default: '',
    description: 'Chat ID',
}
```

---

## Типичные паттерны

### Паттерн 1: Shared компоненты

**Файл:** `nodes/shared/Disclaimers.ts`

```typescript
import { INodeProperties } from 'n8n-workflow';

const disclaimerBlocks: INodeProperties[] = [
    {
        displayName: '<b>Important Notice</b><br/>This is a community node...',
        name: 'notice',
        type: 'notice',
        default: '',
    },
];

export { disclaimerBlocks };
```

**Использование:**

```typescript
import { disclaimerBlocks } from '../shared/Disclaimers';

export class YourNode implements INodeType {
    description: INodeTypeDescription = {
        // ...
        properties: [
            ...disclaimerBlocks,  // Добавление в начало properties
            // Остальные properties
        ],
    };
}
```

**Паттерн:** Переиспользуйте общие UI компоненты через shared модули.

### Паттерн 2: Multiple Operations с разными полями

```typescript
properties: [
    // Выбор операции
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        options: [
            { name: 'Create', value: 'create' },
            { name: 'Get', value: 'get' },
            { name: 'Update', value: 'update' },
            { name: 'Delete', value: 'delete' },
        ],
        default: 'get',
    },
    
    // Поля для create
    {
        displayName: 'Name',
        name: 'name',
        type: 'string',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
    },
    
    // Поля для get/update/delete
    {
        displayName: 'ID',
        name: 'id',
        type: 'string',
        displayOptions: { show: { operation: ['get', 'update', 'delete'] } },
        default: '',
    },
]
```

### Паттерн 3: Условные обязательные поля

```typescript
{
    displayName: 'Error Message',
    name: 'errorMessage',
    type: 'string',
    displayOptions: {
        show: {
            operation: ['answerQuery'],
            ok: [false],  // Показывать только когда ok = false
        },
    },
    default: '',
    description: 'Required if ok is False',
}
```

**Паттерн:** Используйте `displayOptions` для динамических required полей.

### Паттерн 4: Batch обработка элементов

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const operation = this.getNodeParameter('operation', 0) as string;

    // Обработка каждого входящего элемента
    for (let i = 0; i < items.length; i++) {
        try {
            // Получение параметров для конкретного элемента
            const userId = this.getNodeParameter('userId', i) as string;
            
            // Выполнение операции
            const responseData = await yourApiRequest.call(
                this,
                'GET',
                `/users/${userId}`,
            );

            // Добавление результата
            const executionData = this.helpers.constructExecutionMetaData(
                this.helpers.returnJsonArray(responseData),
                { itemData: { item: i } },
            );
            returnData.push(...executionData);
            
        } catch (error) {
            if (this.continueOnFail()) {
                returnData.push({
                    json: { error: (error as Error).message },
                    pairedItem: { item: i },
                });
                continue;
            }
            throw error;
        }
    }

    return [returnData];
}
```

**Паттерн:** Всегда обрабатывайте элементы в цикле, используя индекс для получения параметров.

### Паттерн 5: Price/Amount структуры

```typescript
// Валидация и создание price объектов
const priceLabel = this.getNodeParameter('priceLabel', i) as string;
const priceAmount = this.getNodeParameter('priceAmount', i) as number;

if (!priceLabel || priceLabel.trim() === '') {
    throw new NodeOperationError(
        this.getNode(),
        'Price label is required',
        { itemIndex: i },
    );
}

if (!priceAmount || priceAmount <= 0) {
    throw new NodeOperationError(
        this.getNode(),
        'Price amount must be a positive number',
        { itemIndex: i },
    );
}

const validatedPrices = [{
    label: priceLabel.trim(),
    amount: Math.floor(priceAmount), // Ensure integer
}];
```

**Паттерн:** Всегда валидируйте и нормализуйте финансовые данные.

---

## Чеклист для создания новой ноды

- [ ] **Структура проекта**
  - [ ] Создана директория `credentials/`
  - [ ] Создана директория `nodes/YourNode/`
  - [ ] Добавлены SVG иконки

- [ ] **Credentials**
  - [ ] Создан класс credentials (`YourApi.credentials.ts`)
  - [ ] Определены required поля (API ключи, URLs)
  - [ ] Добавлен метод `test` для проверки credentials
  - [ ] Добавлены notice/disclaimer если нужно

- [ ] **Node класс**
  - [ ] Создан основной класс ноды (`YourNode.node.ts`)
  - [ ] Определен `description` с metadata
  - [ ] Добавлены все операции в `properties`
  - [ ] Реализован метод `execute()`
  - [ ] Добавлена обработка ошибок

- [ ] **Generic Functions**
  - [ ] Создан файл `GenericFunctions.ts`
  - [ ] Реализована базовая функция API запроса
  - [ ] Добавлена обработка ошибок API
  - [ ] Реализованы специфичные helper функции

- [ ] **Конфигурация**
  - [ ] Настроен `package.json` с секцией `n8n`
  - [ ] Настроен `tsconfig.json`
  - [ ] Создан `gulpfile.js` для копирования иконок
  - [ ] Настроен `.npmignore`

- [ ] **Тестирование**
  - [ ] Проверена компиляция (`npm run build`)
  - [ ] Проверен линтинг (`npm run lint`)
  - [ ] Протестированы все операции в n8n

- [ ] **Документация**
  - [ ] Создан `README.md`
  - [ ] Добавлены screenshots (опционально)
  - [ ] Документированы все операции

---

## Полезные ссылки

- [n8n Documentation](https://docs.n8n.io/)
- [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/)
- [n8n Workflow Package (npm)](https://www.npmjs.com/package/n8n-workflow)

---

## Заключение

Этот документ описывает основные паттерны реализации n8n custom node на основе реального проекта `n8n-nodes-telegram-stars`. Используйте его как основу для создания новых нод, адаптируя под специфику вашего API.

### Ключевые принципы:

1. **Модульность** - разделяйте логику на credentials, node class и generic functions
2. **Типизация** - используйте TypeScript типы из `n8n-workflow`
3. **Обработка ошибок** - всегда оборачивайте ошибки в `NodeApiError`
4. **Валидация** - проверяйте входные данные перед API запросами
5. **Документация** - подробно описывайте каждый параметр и операцию
6. **Переиспользование** - создавайте shared компоненты для общих элементов

Удачи в разработке! 🚀
