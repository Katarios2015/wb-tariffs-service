import "dotenv/config";
import { syncTariffsJob } from "./jobs/sync-tariffs.job.js";
import cron from "node-cron";
import knex from "./postgres/knex.js";

class Application {
    constructor() {
        console.log("🚀 WB Tariffs Service starting...");
    }

    async start() {
        try {
            await this.runMigrations();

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

    private async runMigrations(): Promise<void> {
        try {
            console.log("🗄️ Running database migrations...");
            await knex.migrate.latest();
            console.log("✅ Database migrations completed");
        } catch (error) {
            console.error("❌ Database migrations failed:", error);
            throw error;
        }
    }

    private async runSync(): Promise<void> {
        try {
            await syncTariffsJob.execute();
        } catch (error) {
            console.error("❌ Sync failed:", error);
        }
    }
}

// Запуск приложения
const app = new Application();
app.start().catch(console.error);
