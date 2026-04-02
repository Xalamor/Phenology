"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminMiddleware = adminMiddleware;
async function adminMiddleware(request, reply) {
    const authRequest = request;
    const role = authRequest.user?.role;
    if (role !== "admin") {
        return reply.status(403).send({ message: "Admin access required" });
    }
}
