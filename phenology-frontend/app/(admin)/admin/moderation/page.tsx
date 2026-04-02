"use client";

import Link from "next/link";
import { useState } from "react";

type ModerationStatus = "pending" | "approved" | "rejected";

type ModerationItem = {
  id: number;
  title: string;
  category: string;
  locality: string;
  date: string;
  status: ModerationStatus;
  description: string;
};

const MOCK_DATA: ModerationItem[] = [
  {
    id: 1,
    title: "Цветение берёзы",
    category: "Растения",
    locality: "Якутск",
    date: "1 апреля 2026",
    status: "pending",
    description: "Появились первые серёжки, почки раскрываются",
  },
  {
    id: 2,
    title: "Проталины",
    category: "Сезонные изменения",
    locality: "Намский улус",
    date: "30 марта 2026",
    status: "pending",
    description: "На открытых участках появились проталины",
  },
  {
    id: 3,
    title: "Ледоход",
    category: "Водоёмы",
    locality: "Ленский район",
    date: "2 апреля 2026",
    status: "approved",
    description: "Началось движение льда",
  },
];

export default function ModerationPage() {
  const [items, setItems] = useState(MOCK_DATA);

  const handleApprove = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "approved" } : item
      )
    );
  };

  const handleReject = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "rejected" } : item
      )
    );
  };

  return (
    <div className="admin-moderation">
      <div className="admin-section__header">
        <div>
          <span className="eyebrow">Модерация</span>
          <h2>Проверка наблюдений</h2>
        </div>
        <p>Подтверждайте или отклоняйте пользовательские записи</p>
      </div>

      <div className="admin-moderation-list">
        {items.map((item) => (
          <article key={item.id} className="card moderation-card">
            <div className="moderation-card__top">
              <div>
                <h3>{item.title}</h3>
                <span className="muted">{item.locality}</span>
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
              <span>{item.category}</span>
              <span>{item.date}</span>
            </div>

            <p>{item.description}</p>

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
                  >
                    Одобрить
                  </button>

                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => handleReject(item.id)}
                  >
                    Отклонить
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