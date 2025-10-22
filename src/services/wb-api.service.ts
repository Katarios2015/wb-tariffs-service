import { WbTariffResponse, WbWarehouseTariff } from "../types/wb-tariffs.types.js";

export class WbApiService {
    private readonly baseUrl = "https://common-api.wildberries.ru/api/v1/tariffs/box";

    constructor(private readonly apiToken: string) {
        if (!apiToken) {
            throw new Error("WB_API_TOKEN is required");
        }
    }

    async getTariffs(date: string = this.getTodayDate()): Promise<WbTariffResponse> {
        const url = `${this.baseUrl}?date=${date}`;

        console.log(`🔄 Fetching WB tariffs for date: ${date}`);

        const response = await fetch(url, {
            headers: {
                "Authorization": `Bearer ${this.apiToken}`,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`WB API error: ${response.status} ${response.statusText}`);
        }

        const data: WbTariffResponse = await response.json();
        console.log(`✅ Successfully fetched ${data.response.data.warehouseList.length} warehouse tariffs`);

        return data;
    }

    async getTodayTariffs(): Promise<WbWarehouseTariff[]> {
        const response = await this.getTariffs();
        return response.response.data.warehouseList;
    }

    private getTodayDate(): string {
        return new Date().toISOString().split("T")[0];
    }
}

// Создаем экземпляр сервиса (токен из env)
export const wbApiService = new WbApiService(process.env.WB_API_TOKEN || "");
