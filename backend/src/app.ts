import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import Fastify from "fastify";

import { env } from "./config/env";
import { registerAdminRoutes } from "./modules/admin/admin.controller";
import { registerExportRoutes } from "./modules/export/export.controller";
import { registerHealthRoutes } from "./modules/health/health.controller";
import { registerMapRoutes } from "./modules/maps/maps.controller";
import { registerNotificationRoutes } from "./modules/notifications/notification.controller";
import { registerObservationRoutes } from "./modules/observations/observation.controller";
import { registerReferenceRoutes } from "./modules/reference/reference.controller";
import { registerUserRoutes } from "./modules/users/user.controller";

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(multipart, {
    limits: {
      fileSize: 15 * 1024 * 1024, // 15 MB
      files: 5,
    },
  });

  const allowedOrigins = env.CORS_ORIGIN.split(",").map((s) => s.trim());

  await app.register(cors, {
    origin: function (origin, callback) {
      if (!origin) {
        callback(null, env.NODE_ENV === "development");
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS запрещён"), false);
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  });

  await registerHealthRoutes(app);
  await registerUserRoutes(app);
  await registerObservationRoutes(app);
  await registerAdminRoutes(app);
  await registerReferenceRoutes(app);
  await registerMapRoutes(app);
  await registerExportRoutes(app);
  await registerNotificationRoutes(app);

  return app;
}