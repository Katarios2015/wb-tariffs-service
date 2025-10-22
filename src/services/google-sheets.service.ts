import { google } from "googleapis";
import { TariffDbRecord } from "../types/wb-tariffs.types.js";

export class GoogleSheetsService {
    private sheets;

    constructor() {
        // Проверяем не только наличие, но и валидность credentials
        const hasValidCredentials =
            process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
            process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL !== "your_service_account@project.iam.gserviceaccount.com" &&
            process.env.GOOGLE_PRIVATE_KEY &&
            process.env.GOOGLE_PRIVATE_KEY !== "your_private_key_here";

        if (hasValidCredentials) {
            const auth = new google.auth.GoogleAuth({
                credentials: {
                    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
                },
                scopes: ["https://www.googleapis.com/auth/spreadsheets"],
            });

            this.sheets = google.sheets({ version: "v4", auth });
            console.log("🔐 Google Sheets API: Using real credentials");
        } else {
            this.sheets = null;
            console.log("📝 Google Sheets API: Using mock mode (no valid credentials provided)");
        }
    }

    async updateTariffsSheet(spreadsheetId: string, tariffs: TariffDbRecord[]): Promise<void> {
        // Мок-режим если нет валидных credentials
        if (!this.sheets) {
            return this.mockUpdate(spreadsheetId, tariffs);
        }

        // Реальный режим с Google API
        try {
            console.log(`📊 Updating Google Sheet ${spreadsheetId} with ${tariffs.length} tariffs`);

            const values = this.prepareDataForSheets(tariffs);

            await this.sheets.spreadsheets.values.update({
                spreadsheetId,
                range: "stocks_coefs!A:Z",
                valueInputOption: "RAW",
                requestBody: { values },
            });

            console.log(`✅ Successfully updated Google Sheet ${spreadsheetId}`);
        } catch (error) {
            console.error("❌ Error updating Google Sheet:", error);
            console.log("🔄 Falling back to mock mode due to API error");
            return this.mockUpdate(spreadsheetId, tariffs);
        }
    }

    private async mockUpdate(spreadsheetId: string, tariffs: TariffDbRecord[]): Promise<void> {
        const sortedTariffs = [...tariffs].sort((a, b) => {
            const coefA = parseFloat(a.box_delivery_coef_expr) || 0;
            const coefB = parseFloat(b.box_delivery_coef_expr) || 0;
            return coefA - coefB;
        });

        console.log(`📊 [MOCK] Would update Google Sheet ${spreadsheetId}`);
        console.log(`📊 [MOCK] With ${tariffs.length} tariffs sorted by delivery coefficient`);
        console.log(`📊 [MOCK] First 5 sorted tariffs:`);

        sortedTariffs.slice(0, 5).forEach((tariff, index) => {
            console.log(`   ${index + 1}. ${tariff.warehouse_name}: ${tariff.box_delivery_coef_expr}`);
        });

        console.log(`✅ [MOCK] Successfully "updated" Google Sheet ${spreadsheetId}`);
    }

    private prepareDataForSheets(tariffs: TariffDbRecord[]): string[][] {
        const headers = ["Дата", "Склад", "Регион", "Доставка база", "Доставка коэф", "Доставка за литр", "Хранение база", "Хранение коэф", "Хранение за литр"];

        const sortedTariffs = [...tariffs].sort((a, b) => {
            const coefA = parseFloat(a.box_delivery_coef_expr) || 0;
            const coefB = parseFloat(b.box_delivery_coef_expr) || 0;
            return coefA - coefB;
        });

        const rows = sortedTariffs.map((tariff) => [
            tariff.date,
            tariff.warehouse_name,
            tariff.geo_name || "",
            tariff.box_delivery_base || "",
            tariff.box_delivery_coef_expr || "",
            tariff.box_delivery_liter || "",
            tariff.box_storage_base || "",
            tariff.box_storage_coef_expr || "",
            tariff.box_storage_liter || "",
        ]);

        return [headers, ...rows];
    }
}

export const googleSheetsService = new GoogleSheetsService();
