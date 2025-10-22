import { wbApiService } from "./src/services/wb-api.service.js";
import { tariffRepository } from "./src/services/tariff.repository.js";
import { syncTariffsJob } from "./src/jobs/sync-tariffs.job.js";
import { googleSheetsService } from "./src/services/google-sheets.service.js";

import "dotenv/config";

async function testServices() {
    try {
        console.log("🧪 Testing WB API Service...");

        const tariffs = await wbApiService.getTodayTariffs();
        console.log(`✅ Got ${tariffs.length} tariffs from WB API`);

        const today = new Date().toISOString().split("T")[0];
        await tariffRepository.upsertTariffs(tariffs, today);
        console.log("✅ Successfully saved to database");

        const savedTariffs = await tariffRepository.getTariffsByDate(today);
        console.log(`✅ Retrieved ${savedTariffs.length} tariffs from DB`);
    } catch (error) {
        console.error("❌ Error:", error);
    }
}

async function testGoogleSheets() {
    try {
        console.log("\n--- Testing Google Sheets Service (All Tables) ---");

        const today = new Date().toISOString().split("T")[0];
        const tariffs = await tariffRepository.getTariffsByDate(today);

        const spreadsheetIds = [process.env.GOOGLE_SPREADSHEET_1, process.env.GOOGLE_SPREADSHEET_2, process.env.GOOGLE_SPREADSHEET_3].filter(
            (id): id is string => Boolean(id),
        );

        console.log(`📊 Testing ${spreadsheetIds.length} Google Sheets`);

        for (const spreadsheetId of spreadsheetIds) {
            await googleSheetsService.updateTariffsSheet(spreadsheetId, tariffs);
        }

        console.log(`✅ Google Sheets test completed: ${spreadsheetIds.length} tables updated`);
    } catch (error) {
        console.error("❌ Google Sheets test failed:", error);
    }
}
// Запускаем основные тесты
await testServices();
await testGoogleSheets();

// Тестируем job
console.log("\n--- Testing SyncTariffsJob ---");

try {
    await syncTariffsJob.execute();
    console.log("✅ SyncTariffsJob test completed successfully!");
} catch (error) {
    console.error("❌ SyncTariffsJob test failed:", error);
}

console.log("\n🎉 All tests completed!");
