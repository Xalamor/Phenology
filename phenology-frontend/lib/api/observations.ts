import { apiRequest } from "@/lib/api/http";

export type ObservationStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "needs_revision";

export type ObservationCoordinates = {
  lat: number;
  lng: number;
};

export type AiAnalysisResult = {
  speciesName: string;
  speciesLatin: string;
  confidence: number;
  phenophase: string;
  kingdom: string;
  estimatedSizeCm: number | null;
  description: string;
};

export type ObservationAiResultEntry = {
  imageUrl: string;
  result: AiAnalysisResult;
  accepted: boolean | null;
  analyzedAt: string;
};

export type ObservationDto = {
  id: string;
  title: string;
  description: string;
  category: string;
  eventType?: string;
  locality?: string;
  observationDate?: string | null;
  coordinates: ObservationCoordinates;
  regionId?: string | null;
  images: string[];
  aiResults: ObservationAiResultEntry[];
  authorId?: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
};

export type ObservationSummaryDto = {
  id: string;
  title: string;
  category: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
  coordinates: ObservationCoordinates;
  previewImage?: string;
};

export type MyObservationsResponseDto = {
  items: ObservationSummaryDto[];
  total: number;
  page: number;
  limit: number;
};

export type GetMyObservationsParams = {
  status?: ObservationStatus;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "updatedAt" | "title" | "category" | "status";
  sortOrder?: "asc" | "desc";
};

export type CreateObservationDto = {
  title: string;
  description: string;
  category: string;
  eventType: string;
  locality: string;
  observationDate?: string;
  coordinates: ObservationCoordinates;
  regionId?: string;
  status: "draft" | "pending";
};

export type CreateObservationResponseDto = {
  id: string;
  title: string;
  description: string;
  category: string;
  eventType: string;
  locality: string;
  observationDate: string | null;
  coordinates: ObservationCoordinates;
  regionId: string | null;
  images: string[];
  aiResults: ObservationAiResultEntry[];
  authorId: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
};

export type ExifDto = {
  lat?: number;
  lng?: number;
  date?: string;
} | null;

export type AnalyzeTempImageResponseDto = {
  result: AiAnalysisResult;
  exif: ExifDto;
};

export type UploadObservationImagesResponseDto = {
  uploadedImages: string[];
  exifData: ExifDto[];
};

export type MapFeature = {
  id: string;
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    id: string;
    title: string;
    category: string;
    status: ObservationStatus;
    createdAt: string;
    count: number;
  };
};

export type MapFeaturesResponseDto = {
  features: MapFeature[];
};

function buildQuery(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

function normalizeObservation<T extends Record<string, unknown>>(item: T): T {
  return {
    ...item,
    images: Array.isArray(item.images) ? item.images : [],
    aiResults: Array.isArray(item.aiResults) ? item.aiResults : [],
  };
}

export async function getObservations(): Promise<ObservationDto[]> {
  const data = await apiRequest<ObservationDto[]>("/observations", {
    method: "GET",
    auth: false,
  });

  return data.map((item) => normalizeObservation(item) as ObservationDto);
}

export async function getObservationById(id: string): Promise<ObservationDto> {
  const data = await apiRequest<ObservationDto>(`/observations/${id}`, {
    method: "GET",
    auth: false,
  });

  return normalizeObservation(data) as ObservationDto;
}

export async function getMyObservations(
  params: GetMyObservationsParams = {}
): Promise<MyObservationsResponseDto> {
  const query = buildQuery({
    status: params.status,
    page: params.page,
    limit: params.limit,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

  return apiRequest<MyObservationsResponseDto>(`/my/observations${query}`, {
    method: "GET",
    auth: true,
  });
}

export async function createObservation(
  payload: CreateObservationDto
): Promise<CreateObservationResponseDto> {
  const data = await apiRequest<CreateObservationResponseDto>("/observations", {
    method: "POST",
    auth: true,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return normalizeObservation(data) as CreateObservationResponseDto;
}

export async function uploadObservationImages(
  observationId: string,
  files: File[]
): Promise<UploadObservationImagesResponseDto> {
  const formData = new FormData();

  for (const file of files) {
    formData.append("files", file);
  }

  return apiRequest<UploadObservationImagesResponseDto>(
    `/observations/${observationId}/images`,
    {
      method: "POST",
      auth: true,
      body: formData,
    }
  );
}

export async function analyzeTempImage(
  file: File
): Promise<AnalyzeTempImageResponseDto> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<AnalyzeTempImageResponseDto>("/images/ai-analyze", {
    method: "POST",
    auth: true,
    body: formData,
  });
}

export async function analyzeObservationImage(
  observationId: string,
  imageIndex: number,
  payload?: { prompt?: string }
): Promise<AiAnalysisResult> {
  return apiRequest<AiAnalysisResult>(
    `/observations/${observationId}/images/${imageIndex}/ai-analyze`,
    {
      method: "POST",
      auth: true,
      headers: payload
        ? {
            "Content-Type": "application/json",
          }
        : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    }
  );
}

export async function confirmObservationImageAi(
  observationId: string,
  imageIndex: number,
  accepted: boolean,
  speciesName?: string
): Promise<{ message: string; accepted: boolean }> {
  return apiRequest<{ message: string; accepted: boolean }>(
    `/observations/${observationId}/images/${imageIndex}/ai-confirm`,
    {
      method: "POST",
      auth: true,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accepted,
        speciesName,
      }),
    }
  );
}

export async function getMapObservations(params?: {
  category?: string;
}): Promise<MapFeaturesResponseDto> {
  const observations = await getObservations();

  const features = observations
    .filter((item) => {
      if (!item.coordinates) return false;
      if (!Number.isFinite(item.coordinates.lat)) return false;
      if (!Number.isFinite(item.coordinates.lng)) return false;
      if (params?.category && item.category !== params.category) return false;
      return true;
    })
    .map<MapFeature>((item) => ({
      id: item.id,
      geometry: {
        type: "Point",
        coordinates: [item.coordinates.lng, item.coordinates.lat],
      },
      properties: {
        id: item.id,
        title: item.title,
        category: item.category,
        status: item.status,
        createdAt: item.createdAt,
        count: 1,
      },
    }));

  return { features };
}

export async function getMapHeat(
  category?: string
): Promise<MapFeaturesResponseDto> {
  const { features } = await getMapObservations({
    category: category || undefined,
  });

  const buckets = new Map<string, MapFeature>();

  for (const feature of features) {
    const lng = Number(feature.geometry.coordinates[0].toFixed(2));
    const lat = Number(feature.geometry.coordinates[1].toFixed(2));
    const key = `${lng}:${lat}`;

    const existing = buckets.get(key);

    if (existing) {
      existing.properties.count += 1;
      continue;
    }

    buckets.set(key, {
      id: feature.id,
      geometry: {
        type: "Point",
        coordinates: [lng, lat],
      },
      properties: {
        id: feature.properties.id,
        title: feature.properties.title,
        category: feature.properties.category,
        status: feature.properties.status,
        createdAt: feature.properties.createdAt,
        count: 1,
      },
    });
  }

  return {
    features: Array.from(buckets.values()),
  };
}

export async function exportMyObservationsCsv(
  params: GetMyObservationsParams = {}
): Promise<Blob> {
  const data = await getMyObservations({
    ...params,
    page: params.page ?? 1,
    limit: params.limit ?? 1000,
  });

  const escapeCsv = (value: unknown) => {
    const str = String(value ?? "");
    if (str.includes('"') || str.includes(",") || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = [
    "id",
    "title",
    "category",
    "status",
    "createdAt",
    "updatedAt",
    "latitude",
    "longitude",
    "previewImage",
  ];

  const rows = data.items.map((item) => [
    item.id,
    item.title,
    item.category,
    item.status,
    item.createdAt,
    item.updatedAt,
    item.coordinates?.lat ?? "",
    item.coordinates?.lng ?? "",
    item.previewImage ?? "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");

  return new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });
}