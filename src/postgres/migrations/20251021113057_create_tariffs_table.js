/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("tariffs", (table) => {
        table.increments("id").primary();
        table.date("date").notNullable().comment("Дата действия тарифа");
        table.string("tariff_name").notNullable().comment("Название тарифа");
        table.decimal("price", 10, 2).notNullable().comment("Стоимость");
        table.decimal("weight_min", 8, 2).comment("Минимальный вес");
        table.decimal("weight_max", 8, 2).comment("Максимальный вес");
        table.string("dimensions").comment("Габариты");
        table.jsonb("raw_data").comment("Полные сырые данные с API");
        table.timestamp("created_at").defaultTo(knex.fn.now());
        table.timestamp("updated_at").defaultTo(knex.fn.now());

        // Составной уникальный индекс чтобы не было дублей за день
        table.unique(["date", "tariff_name"]);
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTable("tariffs");
}
