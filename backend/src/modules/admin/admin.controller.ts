import { FastifyInstance } from "fastify";
import { authMiddleware } from "../../common/middleware/auth";
import { adminMiddleware } from "../../common/middleware/admin";
import { db, firebaseAuth } from "../../config/firebase";

export async function registerAdminRoutes(app: FastifyInstance) {
  app.get(
    "/admin/observations/pending",
    { preHandler: [authMiddleware, adminMiddleware] },
    async () => {
      const snapshot = await db
        .collection("observations")
        .where("status", "==", "pending")
        .orderBy("createdAt", "desc")
        .get();

      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    }
  );

  app.post(
    "/admin/users/:uid/make-admin",
    { preHandler: [authMiddleware, adminMiddleware] },
    async (request) => {
      const { uid } = request.params as { uid: string };

      await firebaseAuth.setCustomUserClaims(uid, { role: "admin" });

      return { ok: true, uid, role: "admin" };
    }
  );
}