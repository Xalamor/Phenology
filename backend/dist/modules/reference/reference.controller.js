"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerReferenceRoutes = registerReferenceRoutes;
const reference_data_1 = require("./reference.data");
async function registerReferenceRoutes(app) {
    app.get("/reference/catalog", async () => {
        return {
            seasons: reference_data_1.SEASONS,
            categories: reference_data_1.CATEGORIES,
            phenotypes: reference_data_1.PHENOTYPES,
            districts: reference_data_1.DISTRICTS,
        };
    });
    app.get("/reference/categories", async () => {
        return reference_data_1.CATEGORIES;
    });
    app.get("/reference/phenotypes", async (request) => {
        const { category } = request.query;
        if (category) {
            return reference_data_1.PHENOTYPES.filter((p) => p.categorySlug === category);
        }
        return reference_data_1.PHENOTYPES;
    });
    app.get("/reference/districts", async () => {
        return reference_data_1.DISTRICTS;
    });
}
