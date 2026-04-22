import { db } from "../../config/firebase";
import {
  CreateObservationDto,
  MyObservationsQueryDto,
  ObservationStatus,
  ObservationSummaryDto,
} from "./observation.schemas";

type ObservationCoordinates = {
  lat: number;
  lng: number;
};

type ObservationDocument = {
  title: string;
  description: string;
  category: string;
  eventType: string;
  locality: string;
  observationDate: string | null;
  coordinates: ObservationCoordinates;
  regionId: string | null;
  images: string[];
  authorId: string;
  status: ObservationStatus;
  createdAt: string;
  updatedAt: string;
};

type ObservationResponseDto = ObservationDocument & {
  id: string;
};

type MyObservationsResponseDto = {
  items: ObservationSummaryDto[];
  total: number;
  page: number;
  limit: number;
};

type ModerationStatus = "approved" | "rejected" | "needs_revision";

function mapObservationSnapshot(
  snapshot: FirebaseFirestore.DocumentSnapshot
): ObservationResponseDto {
  const data = snapshot.data() as ObservationDocument;

  return {
    id: snapshot.id,
    ...data,
  };
}

function mapObservationSummary(
  snapshot: FirebaseFirestore.QueryDocumentSnapshot
): ObservationSummaryDto {
  const data = snapshot.data() as ObservationDocument;

  return {
    id: snapshot.id,
    title: data.title,
    category: data.category,
    status: data.status,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    coordinates: data.coordinates,
    previewImage: data.images?.[0],
  };
}

export async function createObservation(
  authorId: string,
  dto: CreateObservationDto
): Promise<ObservationResponseDto> {
  const now = new Date().toISOString();

  const payload: ObservationDocument = {
    title: dto.title,
    description: dto.description,
    category: dto.category,
    eventType: dto.eventType,
    locality: dto.locality,
    observationDate: dto.observationDate ?? null,
    coordinates: dto.coordinates,
    regionId: dto.regionId ?? null,
    images: [],
    authorId,
    status: dto.status ?? "pending",
    createdAt: now,
    updatedAt: now,
  };

  const ref = await db.collection("observations").add(payload);
  const snap = await ref.get();

  return mapObservationSnapshot(snap);
}

export async function listApprovedObservations(): Promise<ObservationResponseDto[]> {
  const snapshot = await db
    .collection("observations")
    .where("status", "==", "approved")
    .get();

  return snapshot.docs
    .map((doc) => mapObservationSnapshot(doc))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getObservationById(id: string): Promise<ObservationResponseDto | null> {
  const snap = await db.collection("observations").doc(id).get();

  if (!snap.exists) {
    return null;
  }

  return mapObservationSnapshot(snap);
}

export async function listMyObservations(
  authorId: string,
  query: MyObservationsQueryDto
): Promise<MyObservationsResponseDto> {
  const page = query.page;
  const limit = query.limit;
  const offset = (page - 1) * limit;

  const snapshot = await db
    .collection("observations")
    .where("authorId", "==", authorId)
    .get();

  const filtered = snapshot.docs.filter((doc) => {
    if (!query.status) {
      return true;
    }

    const data = doc.data() as ObservationDocument;
    return data.status === query.status;
  });

  const sorted = filtered.sort((a, b) => {
    const aData = a.data() as ObservationDocument;
    const bData = b.data() as ObservationDocument;

    const aValue = String(aData[query.sortBy] ?? "");
    const bValue = String(bData[query.sortBy] ?? "");

    const comparison = aValue.localeCompare(bValue);

    return query.sortOrder === "asc" ? comparison : -comparison;
  });

  const total = sorted.length;
  const paged = sorted.slice(offset, offset + limit);
  const items = paged.map((doc) => mapObservationSummary(doc));

  return {
    items,
    total,
    page,
    limit,
  };
}

export async function updateObservationStatus(
  id: string,
  status: ModerationStatus,
  moderatorUid: string,
  comment?: string
): Promise<ObservationResponseDto> {
  const ref = db.collection("observations").doc(id);

  await ref.set(
    {
      status,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  await db.collection("moderation_logs").add({
    observationId: id,
    moderatorUid,
    action: status,
    comment: comment || "",
    createdAt: new Date().toISOString(),
  });

  const snap = await ref.get();
  return mapObservationSnapshot(snap);
}