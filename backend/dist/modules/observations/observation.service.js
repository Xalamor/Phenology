"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createObservation = createObservation;
exports.listApprovedObservations = listApprovedObservations;
exports.getObservationById = getObservationById;
exports.listMyObservations = listMyObservations;
exports.updateObservationStatus = updateObservationStatus;
const firebase_1 = require("../../config/firebase");
function mapObservationSnapshot(snapshot) {
    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
    };
}
function mapObservationSummary(snapshot) {
    const data = snapshot.data();
    return {
        id: snapshot.id,
        title: data.title,
        category: data.category,
        status: data.status,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        coordinates: data.coordinates,
        previewImage: data.images[0],
    };
}
async function createObservation(authorId, dto) {
    const now = new Date().toISOString();
    const payload = {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        coordinates: dto.coordinates,
        regionId: dto.regionId ?? null,
        images: dto.images,
        authorId,
        status: dto.status ?? "pending",
        createdAt: now,
        updatedAt: now,
    };
    const ref = await firebase_1.db.collection("observations").add({
        ...payload,
    });
    const snap = await ref.get();
    return mapObservationSnapshot(snap);
}
async function listApprovedObservations() {
    const snapshot = await firebase_1.db
        .collection("observations")
        .where("status", "==", "approved")
        .get();
    return snapshot.docs
        .map((doc) => mapObservationSnapshot(doc))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
async function getObservationById(id) {
    const snap = await firebase_1.db.collection("observations").doc(id).get();
    if (!snap.exists) {
        return null;
    }
    return mapObservationSnapshot(snap);
}
async function listMyObservations(authorId, query) {
    const page = query.page;
    const limit = query.limit;
    const offset = (page - 1) * limit;
    const snapshot = await firebase_1.db
        .collection("observations")
        .where("authorId", "==", authorId)
        .get();
    const filtered = snapshot.docs.filter((doc) => {
        if (!query.status) {
            return true;
        }
        const data = doc.data();
        return data.status === query.status;
    });
    const sorted = filtered.sort((a, b) => {
        const aData = a.data();
        const bData = b.data();
        const aValue = aData[query.sortBy];
        const bValue = bData[query.sortBy];
        const comparison = aValue.localeCompare(bValue);
        if (query.sortOrder === "asc") {
            return comparison;
        }
        return -comparison;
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
async function updateObservationStatus(id, status, moderatorUid, comment) {
    const ref = firebase_1.db.collection("observations").doc(id);
    await ref.set({
        status,
        updatedAt: new Date().toISOString(),
    }, { merge: true });
    await firebase_1.db.collection("moderation_logs").add({
        observationId: id,
        moderatorUid,
        action: status,
        comment: comment || "",
        createdAt: new Date().toISOString(),
    });
    const snap = await ref.get();
    return mapObservationSnapshot(snap);
}
