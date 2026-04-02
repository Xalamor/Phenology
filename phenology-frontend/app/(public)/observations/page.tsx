"use client";

import {
    getMyObservations,
    getObservations,
    type ObservationDto,
    type ObservationStatus,
} from "@/lib/api/observations";
import { useAuth } from "@/lib/auth/AuthContext";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ViewMode = "grid" | "compact";
type SourceMode = "public" | "my";

type UiObservation = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: ObservationStatus;
  createdAt: string;
  coordinates: {
    lat: number;
    lng: number;
  };
};

const CATEGORY_OPTIONS = ["Все категории", "Растения", "Животные", "Погода", "Водоемы", "Почва"];

function statusLabel(status: ObservationStatus): string {
  switch (status) {
    case "draft":
      return "Черновик";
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

export default function ObservationsPage() {
  const { user, loading } = useAuth();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все категории");
  const [status, setStatus] = useState<ObservationStatus | "all">("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [source, setSource] = useState<SourceMode>("public");

  const [items, setItems] = useState<UiObservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData(): Promise<void> {
      if (source === "my" && !user) {
        setItems([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        if (source === "public") {
          const data = await getObservations();
          const mapped: UiObservation[] = data.map((item: ObservationDto) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            category: item.category,
            status: item.status,
            createdAt: item.createdAt,
            coordinates: item.coordinates,
          }));
          setItems(mapped);
        } else {
          const myData = await getMyObservations({
            status: status === "all" ? undefined : status,
            sortBy: "createdAt",
            sortOrder: "desc",
            limit: 100,
            page: 1,
          });

          const mapped: UiObservation[] = myData.items.map((item) => ({
            id: item.id,
            title: item.title,
            description: `${statusLabel(item.status)} • ${item.category}`,
            category: item.category,
            status: item.status,
            createdAt: item.createdAt,
            coordinates: item.coordinates,
          }));

          setItems(mapped);
        }
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Не удалось загрузить наблюдения";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [source, status, user]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesQuery =
        !query.trim() ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase());

      const matchesCategory = category === "Все категории" || item.category === category;

      return matchesQuery && matchesCategory;
    });
  }, [items, query, category]);

  return (
    <main className="observations-page">
      <div className="container">
        <section className="observations-hero">
          <div>
            <span className="eyebrow">Каталог</span>
            <h1>Наблюдения пользователей</h1>
          </div>

          <div className="observations-hero__actions">
            <Link href="/map" className="btn btn--secondary">
              Открыть карту
            </Link>
            <Link href="/observations/new" className="btn btn--primary">
              Создать наблюдение
            </Link>
          </div>
        </section>

        <section className="observations-layout">
          <aside className="card observations-filters">
            <div className="form-stack">
              <div className="tabs-row">
                <button
                  type="button"
                  className={`tab-chip ${source === "public" ? "is-active" : ""}`}
                  onClick={() => setSource("public")}
                >
                  Публичные
                </button>
                <button
                  type="button"
                  className={`tab-chip ${source === "my" ? "is-active" : ""}`}
                  onClick={() => setSource("my")}
                >
                  Мои
                </button>
              </div>

              {source === "my" ? (
                <div className="form-field">
                  <label htmlFor="status">Статус</label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ObservationStatus | "all")}
                  >
                    <option value="all">Все статусы</option>
                    <option value="draft">Черновики</option>
                    <option value="pending">На проверке</option>
                    <option value="approved">Одобрено</option>
                    <option value="needs_revision">На доработке</option>
                    <option value="rejected">Отклонено</option>
                  </select>
                </div>
              ) : null}

              <div className="form-field">
                <label htmlFor="search">Поиск</label>
                <input
                  id="search"
                  type="text"
                  placeholder="Название, описание, категория..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="category">Категория</label>
                <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              {source === "my" && !loading && !user ? (
                <div className="empty-soft">Войдите, чтобы видеть свои наблюдения и их статусы.</div>
              ) : null}
            </div>
          </aside>

          <section className="card observations-content">
            <div className="observations-content__header">
              <div>
                <span className="eyebrow">Результаты</span>
                <h2>Найдено: {filtered.length}</h2>
              </div>

              <div className="catalog-toolbar">
                <button
                  type="button"
                  className={`view-toggle ${viewMode === "grid" ? "is-active" : ""}`}
                  onClick={() => setViewMode("grid")}
                >
                  Сетка
                </button>
                <button
                  type="button"
                  className={`view-toggle ${viewMode === "compact" ? "is-active" : ""}`}
                  onClick={() => setViewMode("compact")}
                >
                  Список
                </button>
              </div>
            </div>

            {error ? <div className="form-error">{error}</div> : null}

            {isLoading ? (
              <div className="empty-soft">Загрузка...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state-large">
                <div className="empty-state-large__icon">○</div>
                <h3>По вашему запросу ничего не найдено</h3>
              </div>
            ) : (
              <div className={viewMode === "grid" ? "catalog-grid" : "catalog-list"}>
                {filtered.map((item) => (
                  <article
                    key={item.id}
                    className={`card catalog-card ${viewMode === "compact" ? "catalog-card--horizontal" : ""}`}
                  >
                    <div className="catalog-card__body">
                      <div className="catalog-card__top">
                        <span className="badge badge--soft">{item.category}</span>
                        <span className="muted">{new Date(item.createdAt).toLocaleDateString("ru-RU")}</span>
                      </div>

                      <h3>{item.title}</h3>

                      <div className="catalog-card__meta">
                        <span>{item.coordinates.lat.toFixed(4)}, {item.coordinates.lng.toFixed(4)}</span>
                        <span>{statusLabel(item.status)}</span>
                      </div>

                      <p>{item.description}</p>

                      <div className="catalog-card__actions">
                        <Link href={`/observations/${item.id}`} className="btn btn--secondary btn--sm">
                          Открыть карточку
                        </Link>
                        <Link href="/map" className="text-link">
                          Показать на карте
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}
