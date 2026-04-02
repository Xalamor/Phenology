"use client";

import { getObservationById, type ObservationDto } from "@/lib/api/observations";
import Link from "next/link";
import { useEffect, useState } from "react";

function getStatusLabel(status: ObservationDto["status"]): string {
  switch (status) {
    case "approved":
      return "Одобрено";
    case "pending":
      return "На проверке";
    case "needs_revision":
      return "На доработке";
    case "draft":
      return "Черновик";
    case "rejected":
      return "Отклонено";
    default:
      return status;
  }
}

function getStatusClass(status: ObservationDto["status"]): string {
  switch (status) {
    case "approved":
      return "status-badge status-badge--approved";
    case "pending":
      return "status-badge status-badge--review";
    case "needs_revision":
      return "status-badge status-badge--revision";
    case "draft":
      return "status-badge status-badge--draft";
    case "rejected":
      return "status-badge status-badge--rejected";
    default:
      return "status-badge";
  }
}

export default function ObservationDetailPage({ params }: { params: { id: string } }) {
  const [observation, setObservation] = useState<ObservationDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData(): Promise<void> {
      setIsLoading(true);
      setError("");

      try {
        const data = await getObservationById(params.id);
        setObservation(data);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Не удалось загрузить карточку";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [params.id]);

  if (isLoading) {
    return (
      <main className="observation-detail-page">
        <div className="container">
          <div className="card" style={{ padding: 24 }}>Загрузка...</div>
        </div>
      </main>
    );
  }

  if (!observation || error) {
    return (
      <main className="observation-detail-page">
        <div className="container">
          <div className="card" style={{ padding: 24 }}>
            <h2>Карточка не найдена</h2>
            <p>{error || "Наблюдение не существует"}</p>
            <Link href="/observations" className="btn btn--secondary">
              Назад в каталог
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const latestAi = observation.aiResults?.[observation.aiResults.length - 1]?.result;

  return (
    <main className="observation-detail-page">
      <div className="container">
        <div className="observation-detail-breadcrumbs">
          <Link href="/" className="text-link">
            Главная
          </Link>
          <span>/</span>
          <Link href="/observations" className="text-link">
            Наблюдения
          </Link>
          <span>/</span>
          <span>{observation.title}</span>
        </div>

        <section className="observation-detail-hero">
          <div>
            <span className="eyebrow">Карточка наблюдения</span>
            <h1>{observation.title}</h1>
            <p>{observation.description}</p>
          </div>

          <div className="observation-detail-hero__actions">
            <span className={getStatusClass(observation.status)}>{getStatusLabel(observation.status)}</span>
            <Link href="/map" className="btn btn--secondary">
              Открыть карту
            </Link>
          </div>
        </section>

        <div className="observation-detail-layout">
          <section className="observation-detail-main">
            <article className="card observation-detail-section">
              <div className="observation-detail-section__header">
                <div>
                  <span className="eyebrow">Локация</span>
                  <h2>GPS координаты</h2>
                </div>
              </div>

              <div className="observation-map-block__meta">
                <div className="observation-map-block__item">
                  <span>Широта</span>
                  <strong>{observation.coordinates.lat.toFixed(6)}</strong>
                </div>
                <div className="observation-map-block__item">
                  <span>Долгота</span>
                  <strong>{observation.coordinates.lng.toFixed(6)}</strong>
                </div>
              </div>

              <a
                className="btn btn--primary btn--sm"
                href={`https://yandex.ru/maps/?ll=${observation.coordinates.lng},${observation.coordinates.lat}&pt=${observation.coordinates.lng},${observation.coordinates.lat}&z=12`}
                target="_blank"
                rel="noreferrer"
              >
                Открыть точку в Яндекс Картах
              </a>
            </article>

            <article className="card observation-detail-section">
              <div className="observation-detail-section__header">
                <div>
                  <span className="eyebrow">AI-подсказка</span>
                  <h2>Распознавание объекта</h2>
                </div>
                {latestAi && <div className="confidence-pill">{Math.round(latestAi.confidence)}%</div>}
              </div>

              {latestAi ? (
                <div className="observation-ai-grid">
                  <div className="observation-ai-card">
                    <span className="observation-ai-card__label">Объект</span>
                    <strong>{latestAi.speciesName}</strong>
                  </div>
                  <div className="observation-ai-card">
                    <span className="observation-ai-card__label">Латынь</span>
                    <strong>{latestAi.speciesLatin}</strong>
                  </div>
                  <div className="observation-ai-card">
                    <span className="observation-ai-card__label">Фенофаза</span>
                    <strong>{latestAi.phenophase}</strong>
                  </div>
                  <div className="observation-ai-card observation-ai-card--full">
                    <span className="observation-ai-card__label">Описание</span>
                    <strong>{latestAi.description}</strong>
                  </div>
                </div>
              ) : (
                <div className="empty-soft">AI-анализ пока не запускался для этого наблюдения.</div>
              )}
            </article>
          </section>

          <aside className="observation-detail-sidebar">
            <article className="card observation-meta-card">
              <div className="observation-meta-card__header">
                <span className="eyebrow">Метаданные</span>
                <h2>Основная информация</h2>
              </div>

              <div className="observation-meta-list">
                <div className="observation-meta-list__item">
                  <span>Категория</span>
                  <strong>{observation.category}</strong>
                </div>
                <div className="observation-meta-list__item">
                  <span>Дата создания</span>
                  <strong>{new Date(observation.createdAt).toLocaleString("ru-RU")}</strong>
                </div>
                <div className="observation-meta-list__item">
                  <span>Изображений</span>
                  <strong>{observation.images.length}</strong>
                </div>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </main>
  );
}
