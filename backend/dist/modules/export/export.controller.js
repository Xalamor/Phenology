"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerExportRoutes = registerExportRoutes;
const auth_1 = require("../../common/middleware/auth");
const export_service_1 = require("./export.service");
async function registerExportRoutes(app) {
    app.get("/export/observations.csv", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const query = request.query;
        const authRequest = request;
        const csv = await (0, export_service_1.exportMyObservationsCsv)(authRequest.user.uid, {
            from: query.from,
            to: query.to,
        });
        return reply
            .header("Content-Type", "text/csv; charset=utf-8")
            .header("Content-Disposition", "attachment; filename=observations.csv")
            .send(csv);
    });
}
