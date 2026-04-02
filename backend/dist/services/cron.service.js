"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCronJobs = startCronJobs;
const node_cron_1 = __importDefault(require("node-cron"));
const firebase_1 = require("../config/firebase");
const notification_service_1 = require("../modules/notifications/notification.service");
const SEASONAL_MESSAGES = {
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
function getCurrentSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5)
        return "spring";
    if (month >= 6 && month <= 8)
        return "summer";
    if (month >= 9 && month <= 11)
        return "autumn";
    return "winter";
}
async function sendSeasonalNotifications() {
    const season = getCurrentSeason();
    const { title, message } = SEASONAL_MESSAGES[season];
    const usersSnap = await firebase_1.db
        .collection("users")
        .where("notificationsSeasonal", "==", true)
        .get();
    if (usersSnap.empty) {
        console.log("[CRON] No users with seasonal notifications enabled");
        return;
    }
    const eligibleUserIds = [];
    for (const doc of usersSnap.docs) {
        const already = await (0, notification_service_1.hasRecentNotification)(doc.id, title, 30);
        if (!already) {
            eligibleUserIds.push(doc.id);
        }
    }
    if (eligibleUserIds.length === 0) {
        console.log("[CRON] All users already have recent seasonal notification");
        return;
    }
    const count = await (0, notification_service_1.createBulkNotifications)(eligibleUserIds, "seasonal", title, message);
    console.log(`[CRON] Sent seasonal notifications to ${count} users`);
}
function startCronJobs() {
    // 0 0 * * * = каждый день в 00:00 UTC = 09:00 Якутск (UTC+9)
    node_cron_1.default.schedule("0 0 * * *", async () => {
        console.log("[CRON] Running seasonal notification job");
        try {
            await sendSeasonalNotifications();
        }
        catch (error) {
            console.error("[CRON] Seasonal notification job failed:", error);
        }
    });
    console.log("[CRON] Scheduled seasonal notifications (daily 00:00 UTC / 09:00 Yakutsk)");
}
