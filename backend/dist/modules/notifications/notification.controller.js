"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerNotificationRoutes = registerNotificationRoutes;
const auth_1 = require("../../common/middleware/auth");
const notification_service_1 = require("./notification.service");
async function registerNotificationRoutes(app) {
    app.get("/notifications", { preHandler: [auth_1.authMiddleware] }, async function (request, reply) {
        const authRequest = request;
        const { limit } = request.query;
        const parsedLimit = Math.min(Math.max(parseInt(limit || "20", 10) || 20, 1), 100);
        const items = await (0, notification_service_1.getUserNotifications)(authRequest.user.uid, parsedLimit);
        return reply.send({ items, total: items.length });
    });
    app.get("/notifications/unread-count", { preHandler: [auth_1.authMiddleware] }, async function (request, reply) {
        const authRequest = request;
        const count = await (0, notification_service_1.getUnreadCount)(authRequest.user.uid);
        return reply.send({ count });
    });
    app.patch("/notifications/:id/read", { preHandler: [auth_1.authMiddleware] }, async function (request, reply) {
        const authRequest = request;
        const { id } = request.params;
        const success = await (0, notification_service_1.markAsRead)(id, authRequest.user.uid);
        if (!success) {
            return reply.status(404).send({ message: "Notification not found" });
        }
        return reply.send({ success: true });
    });
}
