"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildApp = buildApp;
const cors_1 = __importDefault(require("@fastify/cors"));
const multipart_1 = __importDefault(require("@fastify/multipart"));
const fastify_1 = __importDefault(require("fastify"));
const env_1 = require("./config/env");
const admin_controller_1 = require("./modules/admin/admin.controller");
const export_controller_1 = require("./modules/export/export.controller");
const health_controller_1 = require("./modules/health/health.controller");
const maps_controller_1 = require("./modules/maps/maps.controller");
const notification_controller_1 = require("./modules/notifications/notification.controller");
const observation_controller_1 = require("./modules/observations/observation.controller");
const reference_controller_1 = require("./modules/reference/reference.controller");
const user_controller_1 = require("./modules/users/user.controller");
async function buildApp() {
    const app = (0, fastify_1.default)({
        logger: true,
    });
    await app.register(multipart_1.default, {
        limits: {
            fileSize: 15 * 1024 * 1024, // 15 MB
            files: 5,
        },
    });
    const allowedOrigins = env_1.env.CORS_ORIGIN.split(",").map((s) => s.trim());
    await app.register(cors_1.default, {
        origin: function (origin, callback) {
            if (!origin) {
                callback(null, env_1.env.NODE_ENV === "development");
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
    await (0, health_controller_1.registerHealthRoutes)(app);
    await (0, user_controller_1.registerUserRoutes)(app);
    await (0, observation_controller_1.registerObservationRoutes)(app);
    await (0, admin_controller_1.registerAdminRoutes)(app);
    await (0, reference_controller_1.registerReferenceRoutes)(app);
    await (0, maps_controller_1.registerMapRoutes)(app);
    await (0, export_controller_1.registerExportRoutes)(app);
    await (0, notification_controller_1.registerNotificationRoutes)(app);
    return app;
}
