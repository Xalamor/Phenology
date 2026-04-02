import cron from "node-cron";
import { db } from "../config/firebase";
import {
    createBulkNotifications,
    hasRecentNotification,
} from "../modules/notifications/notification.service";

type Season = "spring" | "summer" | "autumn" | "winter";

const SEASONAL_MESSAGES: Record<Season, { title: string; message: string }> = {
  spring: {
    title: "Весенний сезон наблюдений",
    message: "Наступает весна! Наблюдайте за набуханием почек и прилётом птиц",
  },
  summer: {
    title: "Летний сезон наблюдений",
    message: "Летний сезон наблюдений! Обратите внимание на цветение и гнездование",
  },
  autumn: {
    title: "Осенний сезон наблюдений",
    message: "Осенний сезон! Фиксируйте листопад и миграцию птиц",
  },
  winter: {
    title: "Зимний сезон наблюдений",
    message: "Зимний период! Отмечайте ледостав и первый снег",
  },
};

function getCurrentSeason(): Season {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

async function sendSeasonalNotifications(): Promise<void> {
  const season = getCurrentSeason();
  const { title, message } = SEASONAL_MESSAGES[season];

  const usersSnap = await db
    .collection("users")
    .where("notificationsSeasonal", "==", true)
    .get();

  if (usersSnap.empty) {
    console.log("[CRON] No users with seasonal notifications enabled");
    return;
  }

  const eligibleUserIds: string[] = [];

  for (const doc of usersSnap.docs) {
    const already = await hasRecentNotification(doc.id, title, 30);
    if (!already) {
      eligibleUserIds.push(doc.id);
    }
  }

  if (eligibleUserIds.length === 0) {
    console.log("[CRON] All users already have recent seasonal notification");
    return;
  }

  const count = await createBulkNotifications(eligibleUserIds, "seasonal", title, message);
  console.log(`[CRON] Sent seasonal notifications to ${count} users`);
}

export function startCronJobs(): void {
  // 0 0 * * * = каждый день в 00:00 UTC = 09:00 Якутск (UTC+9)
  cron.schedule("0 0 * * *", async () => {
    console.log("[CRON] Running seasonal notification job");
    try {
      await sendSeasonalNotifications();
    } catch (error) {
      console.error("[CRON] Seasonal notification job failed:", error);
    }
  });

  console.log("[CRON] Scheduled seasonal notifications (daily 00:00 UTC / 09:00 Yakutsk)");
}
