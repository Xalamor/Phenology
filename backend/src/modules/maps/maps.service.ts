import { db } from "../../config/firebase";

type GeoJsonFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: Record<string, unknown>;
};

type GeoJsonFeatureCollection = {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
};

type ObservationDoc = {
  title: string;
  category: string;
  status: string;
  coordinates: { lat: number; lng: number };
  images: string[];
  createdAt: string;
};

type MapFilters = {
  category?: string;
  from?: string;
  to?: string;
};

export async function getObservationsGeoJson(
  filters: MapFilters
): Promise<GeoJsonFeatureCollection> {
  const snapshot = await db
    .collection("observations")
    .where("status", "==", "approved")
    .get();

  const features: GeoJsonFeature[] = [];

  for (const doc of snapshot.docs) {
    const data = doc.data() as ObservationDoc;

    if (!data.coordinates || data.coordinates.lat == null || data.coordinates.lng == null) {
      continue;
    }

    if (filters.category && data.category !== filters.category) {
      continue;
    }

    if (filters.from && data.createdAt < filters.from) {
      continue;
    }

    if (filters.to && data.createdAt > filters.to) {
      continue;
    }

    features.push({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [data.coordinates.lng, data.coordinates.lat],
      },
      properties: {
        id: doc.id,
        title: data.title,
        category: data.category,
        status: data.status,
        createdAt: data.createdAt,
        previewImage: data.images?.[0] ?? null,
      },
    });
  }

  return {
    type: "FeatureCollection",
    features,
  };
}

export async function getHeatMapData(
  category?: string
): Promise<GeoJsonFeatureCollection> {
  const snapshot = await db
    .collection("observations")
    .where("status", "==", "approved")
    .get();

  const groups = new Map<
    string,
    { count: number; latSum: number; lngSum: number }
  >();

  for (const doc of snapshot.docs) {
    const data = doc.data() as ObservationDoc;

    if (!data.coordinates || data.coordinates.lat == null || data.coordinates.lng == null) {
      continue;
    }

    if (category && data.category !== category) {
      continue;
    }

    const existing = groups.get(data.category);

    if (existing) {
      existing.count += 1;
      existing.latSum += data.coordinates.lat;
      existing.lngSum += data.coordinates.lng;
    } else {
      groups.set(data.category, {
        count: 1,
        latSum: data.coordinates.lat,
        lngSum: data.coordinates.lng,
      });
    }
  }

  const features: GeoJsonFeature[] = [];

  for (const [cat, agg] of groups) {
    features.push({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [agg.lngSum / agg.count, agg.latSum / agg.count],
      },
      properties: {
        category: cat,
        count: agg.count,
      },
    });
  }

  return {
    type: "FeatureCollection",
    features,
  };
}
