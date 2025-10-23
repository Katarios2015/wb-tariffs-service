import { wbApiService } from "../services/wb-api.service.js";
import { tariffRepository } from "../services/tariff.repository.js";
import { googleSheetsService } from "../services/google-sheets.service.js";
import { TariffDbRecord } from "../types/wb-tariffs.types.js";

export class SyncTariffsJob {
    async execute(): Promise<void> {
        try {
            console.log("🔄 Starting tariffs sync job...");

            // 1. Получаем данные с WB API
            const tariffs = await wbApiService.getTodayTariffs();
            const today = new Date().toISOString().split("T")[0];

            // 2. Сохраняем в БД
            await tariffRepository.upsertTariffs(tariffs, today);

            // 3. Получаем сохраненные данные (уже в правильном формате)
            const savedTariffs = await tariffRepository.getTariffsByDate(today);

            // 4. Обновляем все Google таблицы (N таблиц)
            await this.updateAllGoogleSheets(savedTariffs);

            console.log(`✅ Tariffs sync completed: ${tariffs.length} tariffs updated`);
        } catch (error) {
            console.error("❌ Tariffs sync failed:", error);
            throw error;
        }
    }

    /** Обновляет все Google таблицы из БД */
    private async updateAllGoogleSheets(tariffs: TariffDbRecord[]): Promise<void> {
        try {
            // Получаем список всех spreadsheet_id из БД
            const spreadsheetIds = await this.getSpreadsheetIds();

            console.log(`📊 Updating ${spreadsheetIds.length} Google Sheets`);

            for (const spreadsheetId of spreadsheetIds) {
                await googleSheetsService.updateTariffsSheet(spreadsheetId, tariffs);
            }

            console.log(`✅ Updated ${spreadsheetIds.length} Google Sheets`);
        } catch (error) {
            console.error("❌ Error updating Google Sheets:", error);
        }
    }

    private async getSpreadsheetIds(): Promise<string[]> {
        const ids = [process.env.GOOGLE_SPREADSHEET_1, process.env.GOOGLE_SPREADSHEET_2, process.env.GOOGLE_SPREADSHEET_3].filter((id): id is string =>
            Boolean(id),
        );
        console.log(
            "Available spreadsheet IDs:",
            [process.env.GOOGLE_SPREADSHEET_1, process.env.GOOGLE_SPREADSHEET_2, process.env.GOOGLE_SPREADSHEET_3].filter(Boolean),
        );
        if (ids.length === 0) {
            console.log("⚠️ No Google Spreadsheet IDs configured");
        }

        return ids;
    }
}

export const syncTariffsJob = new SyncTariffsJob();
