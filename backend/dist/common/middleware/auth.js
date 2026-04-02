"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const firebase_1 = require("../../config/firebase");
const user_service_1 = require("../../modules/users/user.service");
async function authMiddleware(request, reply) {
    try {
        const authHeader = request.headers.authorization;
        console.log("AUTH HEADER", authHeader);
        if (!authHeader) {
            return reply.status(401).send({ message: "Authorization header missing" });
        }
        const [type, token] = authHeader.split(" ");
        if (type !== "Bearer" || !token) {
            return reply.status(401).send({ message: "Invalid Authorization header format" });
        }
        const decodedToken = await firebase_1.firebaseAuth.verifyIdToken(token);
        console.log("DECODED TOKEN UID", decodedToken.uid);
        await (0, user_service_1.ensureUserExists)({
            uid: decodedToken.uid,
            email: decodedToken.email || "",
            name: decodedToken.name || "",
        });
        request.user = decodedToken;
    }
    catch (error) {
        console.error("AUTH ERROR", error);
        return reply.status(401).send({
            message: "Invalid or expired Firebase token",
        });
    }
}
