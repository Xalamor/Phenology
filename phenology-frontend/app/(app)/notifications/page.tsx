"use client";

import {
    getNotifications,
    markNotificationAsRead,
    type NotificationItem,
} from "@/lib/api/notifications";
import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData(): Promise<void> {
      setIsLoading(true);
      setError("");

      try {
        const response = await getNotifications(50);
        setItems(response.items);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Не удалось загрузить уведомления";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  async function handleMarkRead(id: string): Promise<void> {
    try {
      await markNotificationAsRead(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item))
      );
    } catch (markError) {
      const message = markError instanceof Error ? markError.message : "Не удалось отметить уведомление";
      setError(message);
    }
  }

  return (
    <main className="profile-page">
      <div className="container">
        <section className="profile-hero">
          <div>
            <h1>Уведомления</h1>
          </div>
        </section>

        {error && <div className="form-error">{error}</div>}

        <section className="card profile-main-card">
          {isLoading ? (
            <div className="empty-soft">Загрузка...</div>
          ) : items.length === 0 ? (
            <div className="empty-soft">Пока нет уведомлений.</div>
          ) : (
            <div className="catalog-list">
              {items.map((item) => (
                <article key={item.id} className="card catalog-card catalog-card--horizontal">
                  <div className="catalog-card__body">
                    <div className="catalog-card__top">
                      <span className={`status-badge ${item.read ? "status-badge--approved" : "status-badge--review"}`}>
                        {item.read ? "Прочитано" : "Новое"}
                      </span>
                      <span className="muted">{new Date(item.createdAt).toLocaleString("ru-RU")}</span>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.message}</p>

                    {!item.read && (
                      <div className="catalog-card__actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => handleMarkRead(item.id)}
                        >
                          Отметить прочитанным
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
