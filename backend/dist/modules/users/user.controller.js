"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUserRoutes = registerUserRoutes;
const auth_1 = require("../../common/middleware/auth");
const user_service_1 = require("./user.service");
async function registerUserRoutes(app) {
    app.get("/profile", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const authRequest = request;
        const uid = authRequest.user.uid;
        const profile = await (0, user_service_1.getMyProfile)(uid);
        if (!profile) {
            return reply.status(404).send({ message: "Profile not found" });
        }
        return profile;
    });
    app.patch("/profile", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const authRequest = request;
        const body = request.body;
        const updated = await (0, user_service_1.updateMyProfile)(authRequest.user.uid, body);
        if (!updated) {
            return reply.status(404).send({ message: "Profile not found" });
        }
        return updated;
    });
}
