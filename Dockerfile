# your node version
FROM node:20-alpine AS deps

WORKDIR /app

COPY ./package*.json .

RUN npm install --omit=dev

FROM node:20-alpine AS builder

WORKDIR /app

COPY ./package*.json .

RUN npm install --include=dev

COPY . .

RUN npm run build

# УДАЛИТЬ ВСЕ knexfile.js файлы после сборки
RUN find . -name "knexfile.js" -type f -delete

FROM node:20-alpine AS runtime

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
# Копируем ТОЛЬКО knexfile.cjs
COPY knexfile.cjs ./knexfile.cjs
COPY --from=builder /app/dist/postgres/migrations ./dist/postgres/migrations

# Создаем символическую ссылку для обратной совместимости
RUN ln -s /app/dist/postgres/migrations /app/migrations

# Команда которая запускает миграции и приложение
CMD sh -c "echo '=== Current directory: ===' && pwd && echo '=== Checking migrations: ===' && ls -la dist/postgres/migrations/ && npx knex migrate:latest --knexfile knexfile.cjs && npm run start"