import { FastifyInstance } from "fastify";
import {
    CATEGORIES,
    DISTRICTS,
    PHENOTYPES,
    SEASONS,
} from "./reference.data";

export async function registerReferenceRoutes(app: FastifyInstance): Promise<void> {
  app.get("/reference/catalog", async () => {
    return {
      seasons: SEASONS,
      categories: CATEGORIES,
      phenotypes: PHENOTYPES,
      districts: DISTRICTS,
    };
  });

  app.get("/reference/categories", async () => {
    return CATEGORIES;
  });

  app.get("/reference/phenotypes", async (request) => {
    const { category } = request.query as { category?: string };

    if (category) {
      return PHENOTYPES.filter((p) => p.categorySlug === category);
    }

    return PHENOTYPES;
  });

  app.get("/reference/districts", async () => {
    return DISTRICTS;
  });
}
