"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  approveObservation,
  getPendingObservations,
  rejectObservation,
  type ModerationItem,
} from "@/lib/api/admin";

function formatObservationDate(item: ModerationItem) {
  const raw = item.observedAt || item.createdAt;
  if (!raw) return "Дата не указана";

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) {
    return "Дата не указана";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function ModerationPage() {
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getPendingObservations();

        if (!active) return;
        setItems(data);
      } catch (err) {
        console.error(err);
        if (!active) return;
        setError("Не удалось загрузить наблюдения на модерацию");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const pendingCount = useMemo(
    () => items.filter((item) => item.status === "pending").length,
    [items]
  );

  const handleApprove = async (id: string) => {
    try {
      setActionId(id);
      await approveObservation(id);

      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      setError("Не удалось одобрить наблюдение");
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setActionId(id);
      await rejectObservation(id);

      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      setError("Не удалось отклонить наблюдение");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="admin-moderation">
      <div className="admin-section__header">
        <div>
          <span className="eyebrow">Модерация</span>
          <h2>Проверка наблюдений</h2>
        </div>
        <p>
          {loading
            ? "Загрузка наблюдений..."
            : `На проверке: ${pendingCount}`}
        </p>
      </div>

      {error && (
        <div className="card" style={{ marginBottom: 16 }}>
          <p>{error}</p>
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <div className="card">
          <p>Новых наблюдений на модерации пока нет.</p>
        </div>
      )}

      <div className="admin-moderation-list">
        {items.map((item) => (
          <article key={item.id} className="card moderation-card">
            <div className="moderation-card__top">
              <div>
                <h3>{item.title || "Без названия"}</h3>
                <span className="muted">{item.locality || "Локация не указана"}</span>
              </div>

              <span
                className={`status ${
                  item.status === "pending"
                    ? "status--pending"
                    : item.status === "approved"
                    ? "status--approved"
                    : "status--rejected"
                }`}
              >
                {item.status === "pending"
                  ? "На проверке"
                  : item.status === "approved"
                  ? "Одобрено"
                  : "Отклонено"}
              </span>
            </div>

            <div className="moderation-card__meta">
              <span>{item.category || "Без категории"}</span>
              <span>{formatObservationDate(item)}</span>
            </div>

            <p>{item.description || "Описание отсутствует"}</p>

            <div className="moderation-card__actions">
              <Link
                href={`/admin/observations/${item.id}`}
                className="btn btn--secondary btn--sm"
              >
                Открыть
              </Link>

              {item.status === "pending" && (
                <>
                  <button
                    className="btn btn--primary btn--sm"
                    onClick={() => handleApprove(item.id)}
                    disabled={actionId === item.id}
                  >
                    {actionId === item.id ? "Сохранение..." : "Одобрить"}
                  </button>

                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => handleReject(item.id)}
                    disabled={actionId === item.id}
                  >
                    {actionId === item.id ? "Сохранение..." : "Отклонить"}
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}