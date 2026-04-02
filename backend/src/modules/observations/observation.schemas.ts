import { z } from "zod";

export const observationStatusSchema = z.enum([
  "draft",
  "pending",
  "approved",
  "rejected",
  "needs_revision",
]);

export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const createObservationSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(5).max(5000),
  category: z.string().min(2).max(50),
  coordinates: coordinatesSchema,
  regionId: z.string().min(1).optional(),
  images: z.array(z.string().min(1)).max(10).optional().default([]),
  status: z.enum(["draft", "pending"]).optional().default("pending"),
});

export const myObservationsQuerySchema = z.object({
  status: observationStatusSchema.optional(),
  sortBy: z.enum(["createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const observationSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  status: observationStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  coordinates: coordinatesSchema,
  previewImage: z.string().optional(),
});

export type CreateObservationDto = z.infer<typeof createObservationSchema>;
export type ObservationStatus = z.infer<typeof observationStatusSchema>;
export type MyObservationsQueryDto = z.infer<typeof myObservationsQuerySchema>;
export type ObservationSummaryDto = z.infer<typeof observationSummarySchema>;