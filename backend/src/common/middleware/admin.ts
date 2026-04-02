import { FastifyReply, FastifyRequest } from "fastify";
import { AuthenticatedRequest } from "../types/auth-request";

export async function adminMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const authRequest = request as AuthenticatedRequest;
  const role = authRequest.user?.role;

  if (role !== "admin") {
    return reply.status(403).send({ message: "Admin access required" });
  }
}