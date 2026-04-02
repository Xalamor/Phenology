"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.observationSummarySchema = exports.myObservationsQuerySchema = exports.createObservationSchema = exports.coordinatesSchema = exports.observationStatusSchema = void 0;
const zod_1 = require("zod");
exports.observationStatusSchema = zod_1.z.enum([
    "draft",
    "pending",
    "approved",
    "rejected",
    "needs_revision",
]);
exports.coordinatesSchema = zod_1.z.object({
    lat: zod_1.z.number().min(-90).max(90),
    lng: zod_1.z.number().min(-180).max(180),
});
exports.createObservationSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(120),
    description: zod_1.z.string().min(5).max(5000),
    category: zod_1.z.string().min(2).max(50),
    coordinates: exports.coordinatesSchema,
    regionId: zod_1.z.string().min(1).optional(),
    images: zod_1.z.array(zod_1.z.string().min(1)).max(10).optional().default([]),
    status: zod_1.z.enum(["draft", "pending"]).optional().default("pending"),
});
exports.myObservationsQuerySchema = zod_1.z.object({
    status: exports.observationStatusSchema.optional(),
    sortBy: zod_1.z.enum(["createdAt", "updatedAt"]).default("createdAt"),
    sortOrder: zod_1.z.enum(["asc", "desc"]).default("desc"),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(50).default(10),
});
exports.observationSummarySchema = zod_1.z.object({
    id: zod_1.z.string(),
    title: zod_1.z.string(),
    category: zod_1.z.string(),
    status: exports.observationStatusSchema,
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
    coordinates: exports.coordinatesSchema,
    previewImage: zod_1.z.string().optional(),
});
