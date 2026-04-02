import { db } from "../../config/firebase";

type ObservationDoc = {
  title: string;
  description: string;
  category: string;
  status: string;
  coordinates: { lat: number; lng: number };
  createdAt: string;
};

type ExportFilters = {
  from?: string;
  to?: string;
};

function escapeCsvField(value: string): string {
  if (value.includes('"') || value.includes(",") || value.includes("\n") || value.includes("\r")) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

export async function exportMyObservationsCsv(
  uid: string,
  filters: ExportFilters
): Promise<string> {
  const snapshot = await db
    .collection("observations")
    .where("authorId", "==", uid)
    .get();

  const header = "id,title,description,category,status,lat,lng,createdAt";
  const rows: string[] = [header];

  for (const doc of snapshot.docs) {
    const data = doc.data() as ObservationDoc;

    if (filters.from && data.createdAt < filters.from) {
      continue;
    }

    if (filters.to && data.createdAt > filters.to) {
      continue;
    }

    const row = [
      escapeCsvField(doc.id),
      escapeCsvField(data.title ?? ""),
      escapeCsvField(data.description ?? ""),
      escapeCsvField(data.category ?? ""),
      escapeCsvField(data.status ?? ""),
      String(data.coordinates?.lat ?? ""),
      String(data.coordinates?.lng ?? ""),
      escapeCsvField(data.createdAt ?? ""),
    ].join(",");

    rows.push(row);
  }

  return rows.join("\r\n");
}
