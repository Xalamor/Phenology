import { buildApp } from "./app";
import { env } from "./config/env";
import { startCronJobs } from "./services/cron.service";

async function start() {
  try {
    const app = await buildApp();

    await app.listen({
      port: env.PORT,
      host: "0.0.0.0",
    });

    console.log(`Server started on http://localhost:${env.PORT}`);

    startCronJobs();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

start();