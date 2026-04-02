import { FastifyInstance } from "fastify";
import { adminMiddleware } from "../../common/middleware/admin";
import { authMiddleware } from "../../common/middleware/auth";
import { AuthenticatedRequest } from "../../common/types/auth-request";
import { db } from "../../config/firebase";
import { analyzeImage, analyzeImageBuffer } from "../../services/ai.service";
import { extractExifData, uploadObservationImages } from "./image.service";
import {
    createObservationSchema,
    myObservationsQuerySchema,
} from "./observation.schemas";
import {
    createObservation,
    getObservationById,
    listApprovedObservations,
    listMyObservations,
    updateObservationStatus,
} from "./observation.service";

export async function registerObservationRoutes(app: FastifyInstance) {
  app.get("/observations", async () => {
    return await listApprovedObservations();
  });

  app.get("/observations/:id", async (request, reply) => {
    const params = request.params as { id: string };
    const data = await getObservationById(params.id);

    if (!data) {
      return reply.status(404).send({ message: "Observation not found" });
    }

    return data;
  });

  app.post("/observations", { preHandler: [authMiddleware] }, async (request, reply) => {
    const parsed = createObservationSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
    }

    const authRequest = request as AuthenticatedRequest;
    const created = await createObservation(authRequest.user.uid, parsed.data);

    return reply.status(201).send(created);
  });

  app.get("/my/observations", { preHandler: [authMiddleware] }, async (request, reply) => {
    const parsedQuery = myObservationsQuerySchema.safeParse(request.query);

    if (!parsedQuery.success) {
      return reply.status(400).send({
        message: "Validation failed",
        errors: parsedQuery.error.flatten(),
      });
    }

    const authRequest = request as AuthenticatedRequest;
    return await listMyObservations(authRequest.user.uid, parsedQuery.data);
  });

  app.patch(
    "/admin/observations/:id/status",
    { preHandler: [authMiddleware, adminMiddleware] },
    async (request, reply) => {
      const params = request.params as { id: string };
      const body = request.body as {
        status: "approved" | "rejected" | "needs_revision";
        comment?: string;
      };

      if (!["approved", "rejected", "needs_revision"].includes(body.status)) {
        return reply.status(400).send({ message: "Invalid status" });
      }

      const authRequest = request as AuthenticatedRequest;

      const updated = await updateObservationStatus(
        params.id,
        body.status,
        authRequest.user.uid,
        body.comment
      );

      return updated;
    }
  );

  app.post(
    "/images/ai-analyze",
    { preHandler: [authMiddleware] },
    async function aiAnalyzeTempImageHandler(request, reply) {
      const parts = (request as any).files();
      let firstFile: { mimetype: string; data: Buffer } | null = null;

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

      const result = await analyzeImageBuffer(firstFile.data, firstFile.mimetype);
      const exif =
        firstFile.mimetype === "image/jpeg" || firstFile.mimetype === "image/jpg"
          ? extractExifData(firstFile.data)
          : null;

      return reply.status(200).send({
        result,
        exif,
      });
    }
  );

  app.post(
    "/observations/:id/images",
    { preHandler: [authMiddleware] },
    async (request, reply) => {
      const params = request.params as { id: string };
      const authRequest = request as AuthenticatedRequest;
      const uid = authRequest.user.uid;

      const observationSnap = await db
        .collection("observations")
        .doc(params.id)
        .get();

      if (!observationSnap.exists) {
        return reply.status(404).send({ message: "Observation not found" });
      }

      const observationData = observationSnap.data()!;

      if (observationData.authorId !== uid) {
        return reply.status(403).send({ message: "Forbidden: not the author" });
      }

      const parts = (request as any).files();
      const files: { mimetype: string; data: Buffer }[] = [];

      for await (const part of parts) {
        files.push({
          mimetype: part.mimetype,
          data: await part.toBuffer(),
        });
      }

      if (files.length === 0) {
        return reply.status(400).send({ message: "No files uploaded" });
      }

      const result = await uploadObservationImages(params.id, uid, files);

      const existingImages: string[] = observationData.images || [];
      const updatedImages = [...existingImages, ...result.uploadedImages];

      const updatePayload: Record<string, unknown> = {
        images: updatedImages,
        updatedAt: new Date().toISOString(),
      };

      const firstExifWithCoords = result.exifData.find(
        (e) => e && e.lat !== undefined && e.lng !== undefined
      );

      if (
        firstExifWithCoords &&
        (!observationData.coordinates ||
          (!observationData.coordinates.lat && !observationData.coordinates.lng))
      ) {
        updatePayload.coordinates = {
          lat: firstExifWithCoords.lat,
          lng: firstExifWithCoords.lng,
        };
      }

      await db
        .collection("observations")
        .doc(params.id)
        .set(updatePayload, { merge: true });

      return reply.status(200).send({
        uploadedImages: result.uploadedImages,
        exifData: result.exifData,
      });
    }
  );

  app.post(
    "/observations/:id/images/:imageIndex/ai-analyze",
    { preHandler: [authMiddleware] },
    async function aiAnalyzeHandler(request, reply) {
      const params = request.params as { id: string; imageIndex: string };
      const authRequest = request as AuthenticatedRequest;
      const uid = authRequest.user.uid;
      const imageIndex = Number(params.imageIndex);

      if (!Number.isInteger(imageIndex) || imageIndex < 0) {
        return reply.status(400).send({ message: "imageIndex must be a non-negative integer" });
      }

      const observationSnap = await db
        .collection("observations")
        .doc(params.id)
        .get();

      if (!observationSnap.exists) {
        return reply.status(404).send({ message: "Observation not found" });
      }

      const observationData = observationSnap.data()!;

      if (observationData.authorId !== uid) {
        return reply.status(403).send({ message: "Forbidden: not the author" });
      }

      const images: string[] = observationData.images || [];

      if (imageIndex >= images.length) {
        return reply.status(400).send({ message: `imageIndex ${imageIndex} out of range (${images.length} images)` });
      }

      const imageUrl = images[imageIndex];
      const body = (request.body || {}) as { prompt?: string };

      const result = await analyzeImage(imageUrl, body.prompt);

      const aiEntry = {
        imageUrl,
        result,
        accepted: null,
        analyzedAt: new Date().toISOString(),
      };

      const existingAiResults: unknown[] = observationData.aiResults || [];
      existingAiResults.push(aiEntry);

      await db
        .collection("observations")
        .doc(params.id)
        .set({ aiResults: existingAiResults, updatedAt: new Date().toISOString() }, { merge: true });

      return reply.status(200).send(result);
    }
  );

  app.post(
    "/observations/:id/images/:imageIndex/ai-confirm",
    { preHandler: [authMiddleware] },
    async function aiConfirmHandler(request, reply) {
      const params = request.params as { id: string; imageIndex: string };
      const authRequest = request as AuthenticatedRequest;
      const uid = authRequest.user.uid;
      const imageIndex = Number(params.imageIndex);

      if (!Number.isInteger(imageIndex) || imageIndex < 0) {
        return reply.status(400).send({ message: "imageIndex must be a non-negative integer" });
      }

      const body = request.body as { accepted: boolean; speciesName?: string };

      if (typeof body.accepted !== "boolean") {
        return reply.status(400).send({ message: "accepted (boolean) is required" });
      }

      const observationSnap = await db
        .collection("observations")
        .doc(params.id)
        .get();

      if (!observationSnap.exists) {
        return reply.status(404).send({ message: "Observation not found" });
      }

      const observationData = observationSnap.data()!;

      if (observationData.authorId !== uid) {
        return reply.status(403).send({ message: "Forbidden: not the author" });
      }

      const images: string[] = observationData.images || [];

      if (imageIndex >= images.length) {
        return reply.status(400).send({ message: `imageIndex ${imageIndex} out of range (${images.length} images)` });
      }

      const imageUrl = images[imageIndex];
      const aiResults: { imageUrl: string; result: Record<string, unknown>; accepted: boolean | null; analyzedAt: string }[] =
        observationData.aiResults || [];

      const entryIndex = aiResults.findIndex((e) => e.imageUrl === imageUrl);

      if (entryIndex === -1) {
        return reply.status(404).send({ message: "No AI analysis found for this image" });
      }

      aiResults[entryIndex].accepted = body.accepted;

      const updatePayload: Record<string, unknown> = {
        aiResults,
        updatedAt: new Date().toISOString(),
      };

      if (body.accepted) {
        const kingdom = aiResults[entryIndex].result.kingdom;
        if (kingdom === "plant" || kingdom === "animal") {
          updatePayload.category = kingdom;
        }
      } else if (body.speciesName) {
        updatePayload.category = body.speciesName;
      }

      await db
        .collection("observations")
        .doc(params.id)
        .set(updatePayload, { merge: true });

      return reply.status(200).send({ message: "AI result confirmed", accepted: body.accepted });
    }
  );
}