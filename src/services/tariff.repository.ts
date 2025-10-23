import { WbWarehouseTariff, TariffDbRecord } from "../types/wb-tariffs.types.js";

import knex from "knex";
const knexConfig = {
    client: "pg",
    connection: {
        host: process.env.POSTGRES_HOST || "postgres",
        port: parseInt(process.env.POSTGRES_PORT || "5432"),
        database: process.env.POSTGRES_DB || "postgres",
        user: process.env.POSTGRES_USER || "postgres",
        password: process.env.POSTGRES_PASSWORD || "postgres",
    },
};

const db = knex(knexConfig);

export class TariffRepository {
    async upsertTariffs(tariffs: WbWarehouseTariff[], date: string): Promise<void> {
        const dbRecords: Omit<TariffDbRecord, "id" | "created_at" | "updated_at">[] = tariffs.map((tariff) => ({
            date,
            warehouse_name: tariff.warehouseName,
            geo_name: tariff.geoName,
            box_delivery_base: tariff.boxDeliveryBase,
            box_delivery_coef_expr: tariff.boxDeliveryCoefExpr,
            box_delivery_liter: tariff.boxDeliveryLiter,
            box_delivery_marketplace_base: tariff.boxDeliveryMarketplaceBase,
            box_delivery_marketplace_coef_expr: tariff.boxDeliveryMarketplaceCoefExpr,
            box_delivery_marketplace_liter: tariff.boxDeliveryMarketplaceLiter,
            box_storage_base: tariff.boxStorageBase,
            box_storage_coef_expr: tariff.boxStorageCoefExpr,
            box_storage_liter: tariff.boxStorageLiter,
            raw_data: tariff,
        }));

        console.log(`💾 Upserting ${dbRecords.length} tariffs for date: ${date}`);

        // Используем knex для upsert (вставка или обновление)
        for (const record of dbRecords) {
            await db("tariffs").insert(record).onConflict(["date", "warehouse_name"]).merge();
        }

        console.log(`✅ Successfully saved ${dbRecords.length} tariffs to database`);
    }

    async getTariffsByDate(date: string): Promise<TariffDbRecord[]> {
        return await db("tariffs").where({ date }).select("*");
    }
}

export const tariffRepository = new TariffRepository();
