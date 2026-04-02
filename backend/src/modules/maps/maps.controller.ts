import { FastifyInstance } from "fastify";
import { getHeatMapData, getObservationsGeoJson } from "./maps.service";

export async function registerMapRoutes(app: FastifyInstance): Promise<void> {
  app.get("/maps/observations", async (request) => {
    const query = request.query as {
      category?: string;
      from?: string;
      to?: string;
    };

    return await getObservationsGeoJson({
      category: query.category,
      from: query.from,
      to: query.to,
    });
  });

  app.get("/maps/heat", async (request) => {
    const query = request.query as { category?: string };

    return await getHeatMapData(query.category);
  });
}
