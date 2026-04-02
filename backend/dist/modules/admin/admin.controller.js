"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAdminRoutes = registerAdminRoutes;
const auth_1 = require("../../common/middleware/auth");
const admin_1 = require("../../common/middleware/admin");
const firebase_1 = require("../../config/firebase");
async function registerAdminRoutes(app) {
    app.get("/admin/observations/pending", { preHandler: [auth_1.authMiddleware, admin_1.adminMiddleware] }, async () => {
        const snapshot = await firebase_1.db
            .collection("observations")
            .where("status", "==", "pending")
            .orderBy("createdAt", "desc")
            .get();
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    });
    app.post("/admin/users/:uid/make-admin", { preHandler: [auth_1.authMiddleware, admin_1.adminMiddleware] }, async (request) => {
        const { uid } = request.params;
        await firebase_1.firebaseAuth.setCustomUserClaims(uid, { role: "admin" });
        return { ok: true, uid, role: "admin" };
    });
}
