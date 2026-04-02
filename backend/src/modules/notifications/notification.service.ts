import { db } from "../../config/firebase";

export type NotificationType = "seasonal" | "moderation" | "system";

type NotificationListItem = {
  id: string;
  createdAt?: string;
} & FirebaseFirestore.DocumentData;

type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
};

export async function getUserNotifications(uid: string, limit: number = 20): Promise<FirebaseFirestore.DocumentData[]> {
  const snap = await db
    .collection("notifications")
    .where("userId", "==", uid)
    .get();

  const items: NotificationListItem[] = snap.docs.map((doc) => ({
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

export async function getUnreadCount(uid: string): Promise<number> {
  const snap = await db
    .collection("notifications")
    .where("userId", "==", uid)
    .where("read", "==", false)
    .get();

  return snap.size;
}

export async function markAsRead(notificationId: string, uid: string): Promise<boolean> {
  const ref = db.collection("notifications").doc(notificationId);
  const snap = await ref.get();

  if (!snap.exists) return false;
  if (snap.data()?.userId !== uid) return false;

  await ref.update({ read: true });
  return true;
}

export async function createNotification(data: CreateNotificationInput): Promise<string> {
  const doc = await db.collection("notifications").add({
    userId: data.userId,
    type: data.type,
    title: data.title,
    message: data.message,
    read: false,
    createdAt: new Date().toISOString(),
  });

  return doc.id;
}

export async function createBulkNotifications(
  userIds: string[],
  type: NotificationType,
  title: string,
  message: string
): Promise<number> {
  let batch = db.batch();
  const now = new Date().toISOString();
  let count = 0;

  for (const userId of userIds) {
    const ref = db.collection("notifications").doc();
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
      batch = db.batch();
    }
  }

  if (count % 500 !== 0) {
    await batch.commit();
  }

  return count;
}

export async function hasRecentNotification(userId: string, title: string, days: number = 30): Promise<boolean> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const snap = await db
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
