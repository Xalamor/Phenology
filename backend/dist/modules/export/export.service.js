"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportMyObservationsCsv = exportMyObservationsCsv;
const firebase_1 = require("../../config/firebase");
function escapeCsvField(value) {
    if (value.includes('"') || value.includes(",") || value.includes("\n") || value.includes("\r")) {
        return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
}
async function exportMyObservationsCsv(uid, filters) {
    const snapshot = await firebase_1.db
        .collection("observations")
        .where("authorId", "==", uid)
        .get();
    const header = "id,title,description,category,status,lat,lng,createdAt";
    const rows = [header];
    for (const doc of snapshot.docs) {
        const data = doc.data();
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
