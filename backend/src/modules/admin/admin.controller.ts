import { FastifyInstance } from "fastify";
import { adminMiddleware } from "../../common/middleware/admin";
import { authMiddleware } from "../../common/middleware/auth";
import { db, firebaseAuth } from "../../config/firebase";

export async function registerAdminRoutes(app: FastifyInstance) {
  app.get(
    "/admin/observations/pending",
    { preHandler: [authMiddleware, adminMiddleware] },
    async () => {
      const snapshot = await db
        .collection("observations")
        .where("status", "==", "pending")
        .get();

      const items = snapshot.docs.map(
        (doc): { id: string; createdAt?: string } & Record<string, unknown> => ({
          id: doc.id,
          ...doc.data(),
        })
      );

      return items.sort((left, right) => {
          const leftCreatedAt = typeof left.createdAt === "string" ? left.createdAt : "";
          const rightCreatedAt = typeof right.createdAt === "string" ? right.createdAt : "";
          return rightCreatedAt.localeCompare(leftCreatedAt);
      });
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