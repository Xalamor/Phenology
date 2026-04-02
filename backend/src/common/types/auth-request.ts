import { FastifyRequest } from "fastify";
import { DecodedIdToken } from "firebase-admin/auth";

export type AuthenticatedRequest = FastifyRequest & {
  user: DecodedIdToken;
};