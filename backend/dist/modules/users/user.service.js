"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureUserExists = ensureUserExists;
exports.getMyProfile = getMyProfile;
exports.updateMyProfile = updateMyProfile;
const firebase_1 = require("../../config/firebase");
async function ensureUserExists(user) {
    const ref = firebase_1.db.collection("users").doc(user.uid);
    const snap = await ref.get();
    if (!snap.exists) {
        await ref.set({
            email: user.email,
            name: user.name || "",
            role: "user",
            status: "active",
            region: "",
            about: "",
            notificationsEmail: true,
            notificationsSeasonal: true,
            notificationsModeration: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
        return;
    }
    await ref.set({
        email: user.email,
        name: user.name || snap.data()?.name || "",
        updatedAt: new Date().toISOString(),
    }, { merge: true });
}
async function getMyProfile(uid) {
    const userSnap = await firebase_1.db.collection("users").doc(uid).get();
    if (!userSnap.exists)
        return null;
    const observationsSnap = await firebase_1.db
        .collection("observations")
        .where("authorId", "==", uid)
        .get();
    const items = observationsSnap.docs.map((doc) => doc.data());
    const totalObservations = items.length;
    const approvedObservations = items.filter((item) => item.status === "approved").length;
    const pendingObservations = items.filter((item) => item.status === "pending").length;
    const categoriesCount = new Set(items.map((item) => item.category).filter(Boolean)).size;
    return {
        id: userSnap.id,
        ...userSnap.data(),
        stats: {
            totalObservations,
            approvedObservations,
            pendingObservations,
            categoriesCount,
        },
    };
}
async function updateMyProfile(uid, payload) {
    const ref = firebase_1.db.collection("users").doc(uid);
    await ref.set({
        name: payload.name,
        region: payload.region,
        about: payload.about,
        notificationsEmail: payload.notificationsEmail,
        notificationsSeasonal: payload.notificationsSeasonal,
        notificationsModeration: payload.notificationsModeration,
        updatedAt: new Date().toISOString(),
    }, { merge: true });
    return await getMyProfile(uid);
}
