import { firebaseAuth } from "../firebase/client";
import { API_URL } from "./config";
import { ApiError, apiRequest } from "./http";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type ObservationStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "needs_revision";

export type AiAnalysisResult = {
  speciesName: string;
  speciesLatin: string;
  kingdom: "plant" | "animal";
  confidence: number;
  phenophase: string;
  estimatedSizeCm: number | null;
  description: string;
};

export type ObservationDto = {
  id: string;
  title: string;
  description: string;
  category: string;
  coordinates: Coordinates;
  regionId?: string | null;
  images: string[];
  authorId: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
  aiResults?: Array<{
    imageUrl: string;
    result: AiAnalysisResult;
    accepted: boolean | null;
    analyzedAt: string;
  }>;
};

export type ObservationSummaryDto = {
  id: string;
  title: string;
  category: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
  coordinates: Coordinates;
  previewImage?: string;
};

export type MyObservationsResponseDto = {
  items: ObservationSummaryDto[];
  total: number;
  page: number;
  limit: number;
};

export type CreateObservationDto = {
  title: string;
  description: string;
  category: string;
  coordinates: Coordinates;
  regionId?: string;
  images?: string[];
  status?: "draft" | "pending";
};

export type ExifDto = {
  lat?: number;
  lng?: number;
  date?: string;
} | null;

export type UploadImagesResponseDto = {
  uploadedImages: string[];
  exifData: ExifDto[];
};

export type MapFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    id?: string;
    title?: string;
    category?: string;
    status?: string;
    createdAt?: string;
    previewImage?: string | null;
    count?: number;
  };
};

export type GeoJsonFeatureCollection = {
  type: "FeatureCollection";
  features: MapFeature[];
};

async function getAuthToken(): Promise<string> {
  const user = firebaseAuth.currentUser;

  if (!user) {
    throw new ApiError("User is not authenticated", 401, null);
  }

  return await user.getIdToken();
}

export async function getObservations(): Promise<ObservationDto[]> {
  return await apiRequest<ObservationDto[]>("/observations", {
    method: "GET",
  });
}

export async function getObservationById(id: string): Promise<ObservationDto> {
  return await apiRequest<ObservationDto>(`/observations/${id}`, {
    method: "GET",
  });
}

export async function getMyObservations(params?: {
  status?: ObservationStatus;
  sortBy?: "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}): Promise<MyObservationsResponseDto> {
  const search = new URLSearchParams();

  if (params?.status) search.set("status", params.status);
  if (params?.sortBy) search.set("sortBy", params.sortBy);
  if (params?.sortOrder) search.set("sortOrder", params.sortOrder);
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));

  const query = search.toString();

  return await apiRequest<MyObservationsResponseDto>(
    `/my/observations${query ? `?${query}` : ""}`,
    {
      method: "GET",
      auth: true,
    }
  );
}

export async function createObservation(payload: CreateObservationDto): Promise<ObservationDto> {
  return await apiRequest<ObservationDto>("/observations", {
    method: "POST",
    auth: true,
    body: payload,
  });
}

export async function uploadObservationImages(
  observationId: string,
  files: File[]
): Promise<UploadImagesResponseDto> {
  const formData = new FormData();

  for (const file of files) {
    formData.append("file", file);
  }

  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/observations/${observationId}/images`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      typeof data?.message === "string"
        ? data.message
        : `Request failed with status ${response.status}`,
      response.status,
      data
    );
  }

  return data as UploadImagesResponseDto;
}

export async function analyzeTempImage(file: File): Promise<{ result: AiAnalysisResult; exif: ExifDto }> {
  const formData = new FormData();
  formData.append("file", file);

  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/images/ai-analyze`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      typeof data?.message === "string"
        ? data.message
        : `Request failed with status ${response.status}`,
      response.status,
      data
    );
  }

  return data as { result: AiAnalysisResult; exif: ExifDto };
}

export async function analyzeObservationImage(
  observationId: string,
  imageIndex: number,
  prompt?: string
): Promise<AiAnalysisResult> {
  return await apiRequest<AiAnalysisResult>(
    `/observations/${observationId}/images/${imageIndex}/ai-analyze`,
    {
      method: "POST",
      auth: true,
      body: prompt ? { prompt } : {},
    }
  );
}

export async function confirmObservationImageAi(
  observationId: string,
  imageIndex: number,
  accepted: boolean,
  speciesName?: string
): Promise<{ message: string; accepted: boolean }> {
  return await apiRequest<{ message: string; accepted: boolean }>(
    `/observations/${observationId}/images/${imageIndex}/ai-confirm`,
    {
      method: "POST",
      auth: true,
      body: {
        accepted,
        ...(speciesName ? { speciesName } : {}),
      },
    }
  );
}

export async function getMapObservations(params?: {
  category?: string;
  from?: string;
  to?: string;
}): Promise<GeoJsonFeatureCollection> {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.from) search.set("from", params.from);
  if (params?.to) search.set("to", params.to);
  const query = search.toString();

  return await apiRequest<GeoJsonFeatureCollection>(
    `/maps/observations${query ? `?${query}` : ""}`,
    { method: "GET" }
  );
}

export async function getMapHeat(category?: string): Promise<GeoJsonFeatureCollection> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return await apiRequest<GeoJsonFeatureCollection>(`/maps/heat${query}`, {
    method: "GET",
  });
}

export async function exportMyObservationsCsv(params?: {
  from?: string;
  to?: string;
}): Promise<Blob> {
  const token = await getAuthToken();
  const search = new URLSearchParams();
  if (params?.from) search.set("from", params.from);
  if (params?.to) search.set("to", params.to);
  const query = search.toString();

  const response = await fetch(`${API_URL}/export/observations.csv${query ? `?${query}` : ""}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(
      text || `Request failed with status ${response.status}`,
      response.status,
      text
    );
  }

  return await response.blob();
}