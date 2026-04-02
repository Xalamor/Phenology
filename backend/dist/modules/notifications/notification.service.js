"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserNotifications = getUserNotifications;
exports.getUnreadCount = getUnreadCount;
exports.markAsRead = markAsRead;
exports.createNotification = createNotification;
exports.createBulkNotifications = createBulkNotifications;
exports.hasRecentNotification = hasRecentNotification;
const firebase_1 = require("../../config/firebase");
async function getUserNotifications(uid, limit = 20) {
    const snap = await firebase_1.db
        .collection("notifications")
        .where("userId", "==", uid)
        .get();
    const items = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    return items
        .sort((a, b) => {
        const aCreatedAt = typeof a.createdAt === "string" ? a.createdAt : "";
        const bCreatedAt = typeof b.createdAt === "string" ? b.createdAt : "";
        return bCreatedAt.localeCompare(aCreatedAt);
    })
        .slice(0, limit);
}
async function getUnreadCount(uid) {
    const snap = await firebase_1.db
        .collection("notifications")
        .where("userId", "==", uid)
        .where("read", "==", false)
        .get();
    return snap.size;
}
async function markAsRead(notificationId, uid) {
    const ref = firebase_1.db.collection("notifications").doc(notificationId);
    const snap = await ref.get();
    if (!snap.exists)
        return false;
    if (snap.data()?.userId !== uid)
        return false;
    await ref.update({ read: true });
    return true;
}
async function createNotification(data) {
    const doc = await firebase_1.db.collection("notifications").add({
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        read: false,
        createdAt: new Date().toISOString(),
    });
    return doc.id;
}
async function createBulkNotifications(userIds, type, title, message) {
    let batch = firebase_1.db.batch();
    const now = new Date().toISOString();
    let count = 0;
    for (const userId of userIds) {
        const ref = firebase_1.db.collection("notifications").doc();
        batch.set(ref, {
            userId,
            type,
            title,
            message,
            read: false,
            createdAt: now,
        });
        count++;
        if (count % 500 === 0) {
            await batch.commit();
            batch = firebase_1.db.batch();
        }
    }
    if (count % 500 !== 0) {
        await batch.commit();
    }
    return count;
}
async function hasRecentNotification(userId, title, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const snap = await firebase_1.db
        .collection("notifications")
        .where("userId", "==", userId)
        .where("title", "==", title)
        .get();
    return snap.docs.some((doc) => {
        const createdAt = doc.data()?.createdAt;
        if (typeof createdAt !== "string") {
            return false;
        }
        return createdAt >= since.toISOString();
    });
}
