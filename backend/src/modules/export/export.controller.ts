import { FastifyInstance } from "fastify";
import { authMiddleware } from "../../common/middleware/auth";
import { AuthenticatedRequest } from "../../common/types/auth-request";
import { exportMyObservationsCsv } from "./export.service";

export async function registerExportRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/export/observations.csv",
    { preHandler: [authMiddleware] },
    async (request, reply) => {
      const query = request.query as { from?: string; to?: string };
      const authRequest = request as AuthenticatedRequest;

      const csv = await exportMyObservationsCsv(authRequest.user.uid, {
        from: query.from,
        to: query.to,
      });

      return reply
        .header("Content-Type", "text/csv; charset=utf-8")
        .header("Content-Disposition", "attachment; filename=observations.csv")
        .send(csv);
    }
  );
}
