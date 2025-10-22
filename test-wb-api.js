import fetch from "node-fetch";

const WB_TOKEN =
    "eyJhbGciOiJFUzI1NiIsImtpZCI6IjIwMjUwNTIwdjEiLCJ0eXAiOiJKV1QifQ.eyJlbnQiOjEsImV4cCI6MTc2NTY3MDIyOSwiaWQiOiIwMTk3NmU0Yy1mZTgwLTc1NDAtODkyMi02NGE5ZWUzYTU4MzYiLCJpaWQiOjQ1OTExNjA5LCJvaWQiOjExMzA0NiwicyI6MTA3Mzc0MTgzMiwic2lkIjoiOTMyYzE3NmEtNTA4NS01YzZmLWJjMzMtNGU4NGNkZjU4ZDdlIiwidCI6ZmFsc2UsInVpZCI6NDU5MTE2MDl9.wDoH8FLdZu1049uPCmhx3UHaw28YJB-CylWeD2LgkpRZFIMlOsUlnlVmfmYKy__JWNjfbDkOtdJ69QpSD5EKag";

const today = new Date().toISOString().split("T")[0];
const API_URL = `https://common-api.wildberries.ru/api/v1/tariffs/box?date=${today}`;

async function testWbApi() {
    try {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${WB_TOKEN}`,
                "Content-Type": "application/json",
            },
        });

        console.log("Status:", response.status);
        console.log("Headers:", Object.fromEntries(response.headers));

        const data = await response.json();
        console.log("Response data:", JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}

testWbApi();
