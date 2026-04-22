import { FastifyInstance } from "fastify";
import { adminMiddleware } from "../../common/middleware/admin";
import { authMiddleware } from "../../common/middleware/auth";
import { db, firebaseAuth } from "../../config/firebase";

type FirestoreTimestampLike = {
  toDate?: () => Date;
};

type ObservationStatus = "pending" | "approved" | "rejected";

type ModerationObservationDto = {
  id: string;
  title: string;
  category: string;
  locality: string;
  description: string;
  status: ObservationStatus;
  createdAt: string | null;
  observedAt: string | null;
  authorId: string | null;
};

function toIsoString(value: unknown): string | null {
  if (!value) return null;

  if (typeof value === "string") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    typeof (value as FirestoreTimestampLike).toDate === "function"
  ) {
    return (value as FirestoreTimestampLike).toDate!().toISOString();
  }

  return null;
}

function mapObservationDoc(
  doc: FirebaseFirestore.QueryDocumentSnapshot<FirebaseFirestore.DocumentData>
): ModerationObservationDto {
  const data = doc.data();

  return {
    id: doc.id,
    title: typeof data.title === "string" ? data.title : "",
    category: typeof data.category === "string" ? data.category : "",
    locality: typeof data.locality === "string" ? data.locality : "",
    description: typeof data.description === "string" ? data.description : "",
    status:
      data.status === "approved" || data.status === "rejected"
        ? data.status
        : "pending",
    createdAt: toIsoString(data.createdAt),
    observedAt: toIsoString(data.observedAt ?? data.dateObserved ?? null),
    authorId: typeof data.userId === "string" ? data.userId : null,
  };
}

function getRequestUser(request: { user?: { uid: string } }) {
  if (!request.user) {
    throw new Error("Unauthorized: request.user is missing");
  }

  return request.user;
}

export async function registerAdminRoutes(app: FastifyInstance) {
  app.get(
    "/admin/observations/pending",
    { preHandler: [authMiddleware, adminMiddleware] },
    async () => {
      const snapshot = await db
        .collection("observations")
        .where("status", "==", "pending")
        .get();

      const items = snapshot.docs.map(mapObservationDoc);

      return items.sort((left, right) => {
        const leftCreatedAt = left.createdAt ?? "";
        const rightCreatedAt = right.createdAt ?? "";
        return rightCreatedAt.localeCompare(leftCreatedAt);
      });
    }
  );

  app.post<{ Params: { id: string } }>(
    "/admin/observations/:id/approve",
    { preHandler: [authMiddleware, adminMiddleware] },
    async (request, reply) => {
      const { id } = request.params;
      const adminUid = getRequestUser(request).uid;

      const observationRef = db.collection("observations").doc(id);
      const observationSnap = await observationRef.get();

      if (!observationSnap.exists) {
        return reply.code(404).send({ message: "Observation not found" });
      }

      const now = new Date().toISOString();

      await observationRef.update({
        status: "approved",
        moderatedAt: now,
        moderatedBy: adminUid,
        updatedAt: now,
      });

      await db.collection("moderation_logs").add({
        observationId: id,
        action: "approved",
        moderatorUid: adminUid,
        createdAt: now,
      });

      return { ok: true, id, status: "approved" };
    }
  );

  app.post<{ Params: { id: string }; Body: { reason?: string } }>(
    "/admin/observations/:id/reject",
    { preHandler: [authMiddleware, adminMiddleware] },
    async (request, reply) => {
      const { id } = request.params;
      const reason =
        request.body && typeof request.body.reason === "string"
          ? request.body.reason
          : "";
      const adminUid = getRequestUser(request).uid;

      const observationRef = db.collection("observations").doc(id);
      const observationSnap = await observationRef.get();

      if (!observationSnap.exists) {
        return reply.code(404).send({ message: "Observation not found" });
      }

      const now = new Date().toISOString();

      await observationRef.update({
        status: "rejected",
        moderatedAt: now,
        moderatedBy: adminUid,
        moderationReason: reason,
        updatedAt: now,
      });

      await db.collection("moderation_logs").add({
        observationId: id,
        action: "rejected",
        moderatorUid: adminUid,
        reason,
        createdAt: now,
      });

      return { ok: true, id, status: "rejected" };
    }
  );

  app.post<{ Params: { uid: string } }>(
    "/admin/users/:uid/make-admin",
    { preHandler: [authMiddleware, adminMiddleware] },
    async (request) => {
      const { uid } = request.params;

      await firebaseAuth.setCustomUserClaims(uid, { role: "admin" });

      return { ok: true, uid, role: "admin" };
    }
  );
}