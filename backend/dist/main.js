"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
const cron_service_1 = require("./services/cron.service");
async function start() {
    try {
        const app = await (0, app_1.buildApp)();
        await app.listen({
            port: env_1.env.PORT,
            host: "0.0.0.0",
        });
        console.log(`Server started on http://localhost:${env_1.env.PORT}`);
        (0, cron_service_1.startCronJobs)();
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
}
start();
