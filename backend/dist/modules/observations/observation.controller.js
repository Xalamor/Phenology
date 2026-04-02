"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerObservationRoutes = registerObservationRoutes;
const admin_1 = require("../../common/middleware/admin");
const auth_1 = require("../../common/middleware/auth");
const firebase_1 = require("../../config/firebase");
const ai_service_1 = require("../../services/ai.service");
const image_service_1 = require("./image.service");
const observation_schemas_1 = require("./observation.schemas");
const observation_service_1 = require("./observation.service");
async function registerObservationRoutes(app) {
    app.get("/observations", async () => {
        return await (0, observation_service_1.listApprovedObservations)();
    });
    app.get("/observations/:id", async (request, reply) => {
        const params = request.params;
        const data = await (0, observation_service_1.getObservationById)(params.id);
        if (!data) {
            return reply.status(404).send({ message: "Observation not found" });
        }
        return data;
    });
    app.post("/observations", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const parsed = observation_schemas_1.createObservationSchema.safeParse(request.body);
        if (!parsed.success) {
            return reply.status(400).send({
                message: "Validation failed",
                errors: parsed.error.flatten(),
            });
        }
        const authRequest = request;
        const created = await (0, observation_service_1.createObservation)(authRequest.user.uid, parsed.data);
        return reply.status(201).send(created);
    });
    app.get("/my/observations", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const parsedQuery = observation_schemas_1.myObservationsQuerySchema.safeParse(request.query);
        if (!parsedQuery.success) {
            return reply.status(400).send({
                message: "Validation failed",
                errors: parsedQuery.error.flatten(),
            });
        }
        const authRequest = request;
        return await (0, observation_service_1.listMyObservations)(authRequest.user.uid, parsedQuery.data);
    });
    app.patch("/admin/observations/:id/status", { preHandler: [auth_1.authMiddleware, admin_1.adminMiddleware] }, async (request, reply) => {
        const params = request.params;
        const body = request.body;
        if (!["approved", "rejected", "needs_revision"].includes(body.status)) {
            return reply.status(400).send({ message: "Invalid status" });
        }
        const authRequest = request;
        const updated = await (0, observation_service_1.updateObservationStatus)(params.id, body.status, authRequest.user.uid, body.comment);
        return updated;
    });
    app.post("/images/ai-analyze", { preHandler: [auth_1.authMiddleware] }, async function aiAnalyzeTempImageHandler(request, reply) {
        const parts = request.files();
        let firstFile = null;
        for await (const part of parts) {
            firstFile = {
                mimetype: part.mimetype,
                data: await part.toBuffer(),
            };
            break;
        }
        if (!firstFile) {
            return reply.status(400).send({ message: "No file uploaded" });
        }
        if (!firstFile.mimetype.startsWith("image/")) {
            return reply.status(400).send({ message: "Uploaded file must be an image" });
        }
        const result = await (0, ai_service_1.analyzeImageBuffer)(firstFile.data, firstFile.mimetype);
        const exif = firstFile.mimetype === "image/jpeg" || firstFile.mimetype === "image/jpg"
            ? (0, image_service_1.extractExifData)(firstFile.data)
            : null;
        return reply.status(200).send({
            result,
            exif,
        });
    });
    app.post("/observations/:id/images", { preHandler: [auth_1.authMiddleware] }, async (request, reply) => {
        const params = request.params;
        const authRequest = request;
        const uid = authRequest.user.uid;
        const observationSnap = await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .get();
        if (!observationSnap.exists) {
            return reply.status(404).send({ message: "Observation not found" });
        }
        const observationData = observationSnap.data();
        if (observationData.authorId !== uid) {
            return reply.status(403).send({ message: "Forbidden: not the author" });
        }
        const parts = request.files();
        const files = [];
        for await (const part of parts) {
            files.push({
                mimetype: part.mimetype,
                data: await part.toBuffer(),
            });
        }
        if (files.length === 0) {
            return reply.status(400).send({ message: "No files uploaded" });
        }
        const result = await (0, image_service_1.uploadObservationImages)(params.id, uid, files);
        const existingImages = observationData.images || [];
        const updatedImages = [...existingImages, ...result.uploadedImages];
        const updatePayload = {
            images: updatedImages,
            updatedAt: new Date().toISOString(),
        };
        const firstExifWithCoords = result.exifData.find((e) => e && e.lat !== undefined && e.lng !== undefined);
        if (firstExifWithCoords &&
            (!observationData.coordinates ||
                (!observationData.coordinates.lat && !observationData.coordinates.lng))) {
            updatePayload.coordinates = {
                lat: firstExifWithCoords.lat,
                lng: firstExifWithCoords.lng,
            };
        }
        await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .set(updatePayload, { merge: true });
        return reply.status(200).send({
            uploadedImages: result.uploadedImages,
            exifData: result.exifData,
        });
    });
    app.post("/observations/:id/images/:imageIndex/ai-analyze", { preHandler: [auth_1.authMiddleware] }, async function aiAnalyzeHandler(request, reply) {
        const params = request.params;
        const authRequest = request;
        const uid = authRequest.user.uid;
        const imageIndex = Number(params.imageIndex);
        if (!Number.isInteger(imageIndex) || imageIndex < 0) {
            return reply.status(400).send({ message: "imageIndex must be a non-negative integer" });
        }
        const observationSnap = await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .get();
        if (!observationSnap.exists) {
            return reply.status(404).send({ message: "Observation not found" });
        }
        const observationData = observationSnap.data();
        if (observationData.authorId !== uid) {
            return reply.status(403).send({ message: "Forbidden: not the author" });
        }
        const images = observationData.images || [];
        if (imageIndex >= images.length) {
            return reply.status(400).send({ message: `imageIndex ${imageIndex} out of range (${images.length} images)` });
        }
        const imageUrl = images[imageIndex];
        const body = (request.body || {});
        const result = await (0, ai_service_1.analyzeImage)(imageUrl, body.prompt);
        const aiEntry = {
            imageUrl,
            result,
            accepted: null,
            analyzedAt: new Date().toISOString(),
        };
        const existingAiResults = observationData.aiResults || [];
        existingAiResults.push(aiEntry);
        await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .set({ aiResults: existingAiResults, updatedAt: new Date().toISOString() }, { merge: true });
        return reply.status(200).send(result);
    });
    app.post("/observations/:id/images/:imageIndex/ai-confirm", { preHandler: [auth_1.authMiddleware] }, async function aiConfirmHandler(request, reply) {
        const params = request.params;
        const authRequest = request;
        const uid = authRequest.user.uid;
        const imageIndex = Number(params.imageIndex);
        if (!Number.isInteger(imageIndex) || imageIndex < 0) {
            return reply.status(400).send({ message: "imageIndex must be a non-negative integer" });
        }
        const body = request.body;
        if (typeof body.accepted !== "boolean") {
            return reply.status(400).send({ message: "accepted (boolean) is required" });
        }
        const observationSnap = await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .get();
        if (!observationSnap.exists) {
            return reply.status(404).send({ message: "Observation not found" });
        }
        const observationData = observationSnap.data();
        if (observationData.authorId !== uid) {
            return reply.status(403).send({ message: "Forbidden: not the author" });
        }
        const images = observationData.images || [];
        if (imageIndex >= images.length) {
            return reply.status(400).send({ message: `imageIndex ${imageIndex} out of range (${images.length} images)` });
        }
        const imageUrl = images[imageIndex];
        const aiResults = observationData.aiResults || [];
        const entryIndex = aiResults.findIndex((e) => e.imageUrl === imageUrl);
        if (entryIndex === -1) {
            return reply.status(404).send({ message: "No AI analysis found for this image" });
        }
        aiResults[entryIndex].accepted = body.accepted;
        const updatePayload = {
            aiResults,
            updatedAt: new Date().toISOString(),
        };
        if (body.accepted) {
            const kingdom = aiResults[entryIndex].result.kingdom;
            if (kingdom === "plant" || kingdom === "animal") {
                updatePayload.category = kingdom;
            }
        }
        else if (body.speciesName) {
            updatePayload.category = body.speciesName;
        }
        await firebase_1.db
            .collection("observations")
            .doc(params.id)
            .set(updatePayload, { merge: true });
        return reply.status(200).send({ message: "AI result confirmed", accepted: body.accepted });
    });
}
