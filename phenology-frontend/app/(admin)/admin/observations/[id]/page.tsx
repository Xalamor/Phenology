"use client";

import Link from "next/link";
import { useState } from "react";

type ModerationStatus = "pending" | "approved" | "rejected" | "needs_revision";

type ObservationModerationDetail = {
  id: string;
  title: string;
  category: string;
  eventType: string;
  locality: string;
  date: string;
  status: ModerationStatus;
  description: string;
  coordinates: {
    latitude: string;
    longitude: string;
  };
  author: {
    name: string;
    email: string;
    role: string;
  };
  ai: {
    label: string;
    eventType: string;
    confidence: number;
    attributes: string[];
  };
};

function getObservation(id: string): ObservationModerationDetail {
  return {
    id,
    title: "Первое цветение берёзы",
    category: "Растения",
    eventType: "Цветение",
    locality: "Якутск",
    date: "1 апреля 2026",
    status: "pending",
    description:
      "На южном склоне появились первые серёжки, почки заметно раскрылись. На фото хорошо видны ранние признаки цветения. Наблюдение сделано утром при устойчивой плюсовой температуре.",
    coordinates: {
      latitude: "62.0355",
      longitude: "129.6755",
    },
    author: {
      name: "Алексей Корнев",
      email: "kornevaleks0705@gmail.com",
      role: "Наблюдатель",
    },
    ai: {
      label: "Берёза",
      eventType: "Цветение",
      confidence: 0.87,
      attributes: ["цветы", "листья"],
    },
  };
}

function getStatusLabel(status: ModerationStatus) {
  switch (status) {
    case "pending":
      return "На проверке";
    case "approved":
      return "Одобрено";
    case "rejected":
      return "Отклонено";
    case "needs_revision":
      return "На доработке";
    default:
      return status;
  }
}

function getStatusClass(status: ModerationStatus) {
  switch (status) {
    case "pending":
      return "status-badge status-badge--review";
    case "approved":
      return "status-badge status-badge--approved";
    case "rejected":
      return "status-badge status-badge--rejected";
    case "needs_revision":
      return "status-badge status-badge--revision";
    default:
      return "status-badge";
  }
}

export default function AdminObservationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const initialData = getObservation(params.id);

  const [status, setStatus] = useState<ModerationStatus>(initialData.status);
  const [comment, setComment] = useState("");
  const [lastAction, setLastAction] = useState("");

  const handleApprove = () => {
    setStatus("approved");
    setLastAction("Наблюдение одобрено");
    console.log("MODERATION_APPROVE", {
      id: initialData.id,
      comment,
    });
  };

  const handleReject = () => {
    setStatus("rejected");
    setLastAction("Наблюдение отклонено");
    console.log("MODERATION_REJECT", {
      id: initialData.id,
      comment,
    });
  };

  const handleRevision = () => {
    setStatus("needs_revision");
    setLastAction("Наблюдение отправлено на доработку");
    console.log("MODERATION_REVISION", {
      id: initialData.id,
      comment,
    });
  };

  return (
    <div className="admin-observation-detail">
      <div className="admin-detail-breadcrumbs">
        <Link href="/admin/dashboard" className="text-link">
          Дашборд
        </Link>
        <span>/</span>
        <Link href="/admin/moderation" className="text-link">
          Модерация
        </Link>
        <span>/</span>
        <span>{initialData.title}</span>
      </div>

      <section className="admin-detail-hero">
        <div>
          <span className="eyebrow">Карточка модерации</span>
          <h2>{initialData.title}</h2>
          <p>
            На этом экране администратор проверяет содержание наблюдения,
            фотографию, координаты, AI-подсказку и принимает решение по записи.
          </p>
        </div>

        <div className="admin-detail-hero__side">
          <span className={getStatusClass(status)}>{getStatusLabel(status)}</span>
        </div>
      </section>

      <div className="admin-detail-layout">
        <section className="admin-detail-main">
          <article className="card admin-detail-gallery">
            <div className="admin-detail-gallery__image" />
            <div className="admin-detail-gallery__thumbs">
              <div className="admin-detail-gallery__thumb" />
              <div className="admin-detail-gallery__thumb" />
              <div className="admin-detail-gallery__thumb" />
            </div>
          </article>

          <article className="card admin-detail-section">
            <div className="admin-detail-section__header">
              <div>
                <span className="eyebrow">Описание</span>
                <h3>Содержимое наблюдения</h3>
              </div>
            </div>

            <div className="admin-detail-text">
              <p>{initialData.description}</p>
            </div>
          </article>

          <article className="card admin-detail-section">
            <div className="admin-detail-section__header">
              <div>
                <span className="eyebrow">AI-анализ</span>
                <h3>Автоматическая подсказка</h3>
              </div>
              <div className="confidence-pill">
                {Math.round(initialData.ai.confidence * 100)}%
              </div>
            </div>

            <div className="admin-detail-ai-grid">
              <div className="admin-detail-ai-card">
                <span>Распознанный объект</span>
                <strong>{initialData.ai.label}</strong>
              </div>

              <div className="admin-detail-ai-card">
                <span>Тип события</span>
                <strong>{initialData.ai.eventType}</strong>
              </div>

              <div className="admin-detail-ai-card admin-detail-ai-card--full">
                <span>Выявленные признаки</span>
                <div className="admin-detail-attributes">
                  {initialData.ai.attributes.map((attribute) => (
                    <span key={attribute} className="achievement-pill">
                      {attribute}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>

          <article className="card admin-detail-section">
            <div className="admin-detail-section__header">
              <div>
                <span className="eyebrow">Геоданные</span>
                <h3>Локация наблюдения</h3>
              </div>
            </div>

            <div className="admin-detail-map">
              <div className="admin-detail-map__canvas">
                <div className="admin-detail-map__marker" />
                <div className="admin-detail-map__grid" />
              </div>

              <div className="admin-detail-map__meta">
                <div className="admin-detail-meta-box">
                  <span>Населённый пункт</span>
                  <strong>{initialData.locality}</strong>
                </div>
                <div className="admin-detail-meta-box">
                  <span>Широта</span>
                  <strong>{initialData.coordinates.latitude}</strong>
                </div>
                <div className="admin-detail-meta-box">
                  <span>Долгота</span>
                  <strong>{initialData.coordinates.longitude}</strong>
                </div>
              </div>
            </div>
          </article>
        </section>

        <aside className="admin-detail-sidebar">
          <article className="card admin-detail-side-card">
            <div className="admin-detail-section__header admin-detail-section__header--compact">
              <div>
                <span className="eyebrow">Метаданные</span>
                <h3>Основная информация</h3>
              </div>
            </div>

            <div className="admin-detail-side-list">
              <div className="admin-detail-side-list__item">
                <span>Категория</span>
                <strong>{initialData.category}</strong>
              </div>
              <div className="admin-detail-side-list__item">
                <span>Тип явления</span>
                <strong>{initialData.eventType}</strong>
              </div>
              <div className="admin-detail-side-list__item">
                <span>Дата наблюдения</span>
                <strong>{initialData.date}</strong>
              </div>
            </div>
          </article>

          <article className="card admin-detail-side-card">
            <div className="admin-detail-section__header admin-detail-section__header--compact">
              <div>
                <span className="eyebrow">Автор</span>
                <h3>Данные пользователя</h3>
              </div>
            </div>

            <div className="admin-detail-side-list">
              <div className="admin-detail-side-list__item">
                <span>Имя</span>
                <strong>{initialData.author.name}</strong>
              </div>
              <div className="admin-detail-side-list__item">
                <span>Email</span>
                <strong>{initialData.author.email}</strong>
              </div>
              <div className="admin-detail-side-list__item">
                <span>Роль</span>
                <strong>{initialData.author.role}</strong>
              </div>
            </div>
          </article>

          <article className="card admin-detail-side-card">
            <div className="admin-detail-section__header admin-detail-section__header--compact">
              <div>
                <span className="eyebrow">Решение</span>
                <h3>Действия модератора</h3>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="moderation-comment">Комментарий</label>
              <textarea
                id="moderation-comment"
                rows={5}
                placeholder="Напишите причину отклонения или замечание для доработки"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div className="admin-detail-actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleApprove}
              >
                Одобрить
              </button>

              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleRevision}
              >
                На доработку
              </button>

              <button
                type="button"
                className="btn btn--ghost btn--sm admin-danger-btn"
                onClick={handleReject}
              >
                Отклонить
              </button>
            </div>

            {lastAction && (
              <div className="admin-detail-result-note">
                <strong>{lastAction}</strong>
                <span>
                  Дальше сюда подключается backend-метод модерации и запись
                  решения в журнал.
                </span>
              </div>
            )}
          </article>
        </aside>
      </div>
    </div>
  );
}