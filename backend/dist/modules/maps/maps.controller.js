"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerMapRoutes = registerMapRoutes;
const maps_service_1 = require("./maps.service");
async function registerMapRoutes(app) {
    app.get("/maps/observations", async (request) => {
        const query = request.query;
        return await (0, maps_service_1.getObservationsGeoJson)({
            category: query.category,
            from: query.from,
            to: query.to,
        });
    });
    app.get("/maps/heat", async (request) => {
        const query = request.query;
        return await (0, maps_service_1.getHeatMapData)(query.category);
    });
}
