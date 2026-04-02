"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHealthRoutes = registerHealthRoutes;
const firebase_1 = require("../../config/firebase");
async function registerHealthRoutes(app) {
    app.get("/health", async () => {
        return { ok: true };
    });
    app.get("/health/firebase", async (_request, reply) => {
        try {
            const testRef = firebase_1.db.collection("_healthcheck").doc("firebase");
            await testRef.set({
                ping: true,
                updatedAt: new Date().toISOString(),
            });
            const snap = await testRef.get();
            return {
                ok: true,
                firebase: true,
                data: snap.data(),
            };
        }
        catch (error) {
            console.error("FIREBASE HEALTH ERROR:", error);
            return reply.status(500).send({
                ok: false,
                firebase: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
