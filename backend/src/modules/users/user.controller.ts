import { FastifyInstance } from "fastify";
import { authMiddleware } from "../../common/middleware/auth";
import { getMyProfile, updateMyProfile } from "./user.service";
import { AuthenticatedRequest } from "../../common/types/auth-request";

export async function registerUserRoutes(app: FastifyInstance) {
  app.get("/profile", { preHandler: [authMiddleware] }, async (request, reply) => {
    const authRequest = request as AuthenticatedRequest;

    const uid = authRequest.user.uid;
    const profile = await getMyProfile(uid);

    if (!profile) {
      return reply.status(404).send({ message: "Profile not found" });
    }

    return profile;
  });

  app.patch("/profile", { preHandler: [authMiddleware] }, async (request, reply) => {
    const authRequest = request as AuthenticatedRequest;

    const body = request.body as {
      name: string;
      region: string;
      about: string;
      notificationsEmail: boolean;
      notificationsSeasonal: boolean;
      notificationsModeration: boolean;
    };

    const updated = await updateMyProfile(authRequest.user.uid, body);

    if (!updated) {
      return reply.status(404).send({ message: "Profile not found" });
    }

    return updated;
  });
}