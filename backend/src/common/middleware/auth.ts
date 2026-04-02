import { FastifyReply, FastifyRequest } from "fastify";
import { DecodedIdToken } from "firebase-admin/auth";
import { firebaseAuth } from "../../config/firebase";
import { ensureUserExists } from "../../modules/users/user.service";

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({ message: "Authorization header missing" });
    }

    const [type, token] = authHeader.split(" ");

    if (type !== "Bearer" || !token) {
      return reply.status(401).send({ message: "Invalid Authorization header format" });
    }

    const decodedToken = await firebaseAuth.verifyIdToken(token);

    await ensureUserExists({
      uid: decodedToken.uid,
      email: decodedToken.email || "",
      name: decodedToken.name || "",
    });

    (request as FastifyRequest & { user: DecodedIdToken }).user = decodedToken;
  } catch (error) {
    console.error("AUTH ERROR", error);

    return reply.status(401).send({
      message: "Invalid or expired Firebase token",
    });
  }
}