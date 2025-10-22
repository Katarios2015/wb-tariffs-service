/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    // Сначала удалим старую таблицу
    await knex.schema.dropTableIfExists("tariffs");

    // Создадим новую с правильной структурой
    return knex.schema.createTable("tariffs", (table) => {
        table.increments("id").primary();
        table.date("date").notNullable().comment("Дата действия тарифа");

        // Основные поля из API WB
        table.string("warehouse_name").notNullable().comment("Название склада");
        table.string("geo_name").comment("Регион");

        // Тарифы доставки
        table.string("box_delivery_base").comment("Базовая стоимость доставки");
        table.string("box_delivery_coef_expr").comment("Коэффициент доставки");
        table.string("box_delivery_liter").comment("Стоимость доставки за литр");

        // Тарифы доставки маркетплейс
        table.string("box_delivery_marketplace_base").comment("Базовая стоимость доставки маркетплейс");
        table.string("box_delivery_marketplace_coef_expr").comment("Коэффициент доставки маркетплейс");
        table.string("box_delivery_marketplace_liter").comment("Стоимость доставки маркетплейс за литр");

        // Тарифы хранения
        table.string("box_storage_base").comment("Базовая стоимость хранения");
        table.string("box_storage_coef_expr").comment("Коэффициент хранения");
        table.string("box_storage_liter").comment("Стоимость хранения за литр");

        // Служебные поля
        table.jsonb("raw_data").comment("Полные сырые данные с API");
        table.timestamp("created_at").defaultTo(knex.fn.now());
        table.timestamp("updated_at").defaultTo(knex.fn.now());

        // Уникальный индекс - одна запись на склад за день
        table.unique(["date", "warehouse_name"]);
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTable("tariffs");
}
