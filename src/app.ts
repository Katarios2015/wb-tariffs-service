import "dotenv/config";
import { syncTariffsJob } from "./jobs/sync-tariffs.job.js";
import cron from "node-cron";

class Application {
    constructor() {
        console.log("🚀 WB Tariffs Service starting...");
    }

    async start() {
        try {
            // Запускаем сразу при старте
            await this.runSync();

            // Настраиваем cron: каждый час в 0 минут
            cron.schedule("0 * * * *", () => {
                console.log("⏰ Scheduled tariffs sync triggered");
                this.runSync().catch(console.error);
            });

            console.log("✅ Application started. Scheduled sync: every hour at 0 minutes");
        } catch (error) {
            console.error("❌ Failed to start application:", error);
            process.exit(1);
        }
    }

    private async runSync(): Promise<void> {
        try {
            await syncTariffsJob.execute();
        } catch (error) {
            console.error("❌ Sync failed:", error);
            // Не выходим из приложения при ошибке синхронизации
        }
    }
}

// Запуск приложения
const app = new Application();
app.start().catch(console.error);
