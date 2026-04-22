import { z } from "zod";

export const createObservationSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1),
  eventType: z.string().trim().min(1),
  locality: z.string().trim().min(1),
  observationDate: z.string().trim().optional(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  regionId: z.string().trim().optional(),
  status: z.enum(["draft", "pending"]).optional(),
});

export type CreateObservationDto = z.infer<typeof createObservationSchema>;

export const myObservationsQuerySchema = z.object({
  status: z.enum(["draft", "pending", "approved", "rejected"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["createdAt", "updatedAt", "title", "category", "status"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type MyObservationsQueryDto = z.infer<typeof myObservationsQuerySchema>;

export type ObservationStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "needs_revision";

export type ObservationSummaryDto = {
  id: string;
  title: string;
  category: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  previewImage?: string;
};