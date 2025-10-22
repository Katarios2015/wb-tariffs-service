# WB Tariffs Service

Сервис для регулярного получения тарифов Wildberries и обновления Google таблиц.

## 🚀 Быстрый старт

```bash
# Первый запуск (собирает образы)
docker compose up --build

# Последующие запуски (использует кэш)
docker compose up

# Остановка
docker compose down


Тестовые таблицы (с заполненными данными из приложения):
📋 Таблица 1: https://docs.google.com/spreadsheets/d/1-NbVXmAVS2af1lRt1FdJ1kd-RJeG28uzJv4H0xCPe48/edit?gid=0#gid=0

📋 Таблица 2: https://docs.google.com/spreadsheets/d/1qI8xi-DhUtv7yBfRHDlMAlNR4Ivu_RnYIcwrB6jNyDg/edit?gid=0#gid=0

📋 Таблица 3: https://docs.google.com/spreadsheets/d/199O-ZXblA76ENTi5zM42qy2R4gpV2HJeMcZsE5Gtpew/edit?gid=0#gid=0

Для использования своих таблиц:

2. Настройте Service Account в Google Cloud Console
3. Расшарите таблицы с Service Account

Создание своих таблиц:

1. Создайте Google таблицы с листом `stocks_coefs`

2. Настройка доступа
   Настройте Service Account в Google Cloud Console

Поделитесь каждой таблицей с email сервисного аккаунта

Дайте сервисному аккаунту права Редактор (Editor)

3. Получение ID таблиц
   ID находится в URL таблицы:

text
https://docs.google.com/spreadsheets/d/{ВАШ_ID_ТАБЛИЦЫ}/edit

4. Создать .env:
скопировать данные из example.env и добавить данные:

# WB API

WB_API_TOKEN=your_wb_token_here - обязательно

# Google Sheets (настроить свой Service Account)

GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY=your_private_key_here

# Ваши Google таблицы(id)

GOOGLE_SPREADSHEET_1=your_spreadsheet_id_1
GOOGLE_SPREADSHEET_2=your_spreadsheet_id_2
GOOGLE_SPREADSHEET_3=your_spreadsheet_id_3

Данные google аккаунта добавлять не обязательно, сработают моковые данные информация о работе приложения отобразится в консоли.
```
