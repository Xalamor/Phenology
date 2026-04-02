import { FastifyInstance } from "fastify";
import { authMiddleware } from "../../common/middleware/auth";
import { AuthenticatedRequest } from "../../common/types/auth-request";
import { getUnreadCount, getUserNotifications, markAsRead } from "./notification.service";

export async function registerNotificationRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/notifications",
    { preHandler: [authMiddleware] },
    async function (request, reply) {
      const authRequest = request as AuthenticatedRequest;
      const { limit } = request.query as { limit?: string };
      const parsedLimit = Math.min(Math.max(parseInt(limit || "20", 10) || 20, 1), 100);
      const items = await getUserNotifications(authRequest.user.uid, parsedLimit);
      return reply.send({ items, total: items.length });
    }
  );

  app.get(
    "/notifications/unread-count",
    { preHandler: [authMiddleware] },
    async function (request, reply) {
      const authRequest = request as AuthenticatedRequest;
      const count = await getUnreadCount(authRequest.user.uid);
      return reply.send({ count });
    }
  );

  app.patch(
    "/notifications/:id/read",
    { preHandler: [authMiddleware] },
    async function (request, reply) {
      const authRequest = request as AuthenticatedRequest;
      const { id } = request.params as { id: string };
      const success = await markAsRead(id, authRequest.user.uid);

      if (!success) {
        return reply.status(404).send({ message: "Notification not found" });
      }

      return reply.send({ success: true });
    }
  );
}
