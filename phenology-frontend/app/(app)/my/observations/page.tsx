"use client";

import {
    exportMyObservationsCsv,
    getMyObservations,
    type ObservationStatus,
    type ObservationSummaryDto,
} from "@/lib/api/observations";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type TabKey = "all" | ObservationStatus;

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "all", label: "Все" },
  { key: "draft", label: "Черновики" },
  { key: "pending", label: "На проверке" },
  { key: "approved", label: "Одобрены" },
  { key: "needs_revision", label: "На доработке" },
  { key: "rejected", label: "Отклонены" },
];

function getStatusLabel(status: ObservationStatus): string {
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

function getStatusClass(status: ObservationStatus): string {
  switch (status) {
    case "draft":
      return "status-badge status-badge--draft";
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

export default function MyObservationsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [items, setItems] = useState<ObservationSummaryDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    async function loadData(): Promise<void> {
      setIsLoading(true);
      setError("");

      try {
        const data = await getMyObservations({
          status: activeTab === "all" ? undefined : activeTab,
          sortBy: "createdAt",
          sortOrder: "desc",
          limit: 50,
          page: 1,
        });

        setItems(data.items);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Не удалось загрузить наблюдения";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [activeTab]);

  const stats = useMemo(() => {
    return {
      total: items.length,
      approved: items.filter((item) => item.status === "approved").length,
      pending: items.filter((item) => item.status === "pending").length,
      drafts: items.filter((item) => item.status === "draft").length,
    };
  }, [items]);

  async function handleExportCsv(): Promise<void> {
    setIsExporting(true);
    setError("");

    try {
      const blob = await exportMyObservationsCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `observations-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (exportError) {
      const message = exportError instanceof Error ? exportError.message : "Не удалось выгрузить CSV";
      setError(message);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <main className="my-observations-page">
      <div className="container">
        <section className="my-observations-hero">
          <div>
            <span className="eyebrow">Личный кабинет</span>
            <h1>Мои наблюдения</h1>
            <p>
              Страница подключена к backend: реальные статусы, черновики,
              модерация и CSV-экспорт.
            </p>
          </div>

          <div className="my-observations-hero__actions">
            <Link href="/observations/new" className="btn btn--primary">
              Создать наблюдение
            </Link>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleExportCsv}
              disabled={isExporting}
            >
              {isExporting ? "Готовим CSV..." : "Скачать CSV"}
            </button>
          </div>
        </section>

        {error && <div className="form-error">{error}</div>}

        <section className="my-observations-stats">
          <article className="card my-stat-card">
            <span className="my-stat-card__label">Всего в списке</span>
            <strong>{stats.total}</strong>
          </article>
          <article className="card my-stat-card">
            <span className="my-stat-card__label">Одобрено</span>
            <strong>{stats.approved}</strong>
          </article>
          <article className="card my-stat-card">
            <span className="my-stat-card__label">На проверке</span>
            <strong>{stats.pending}</strong>
          </article>
          <article className="card my-stat-card">
            <span className="my-stat-card__label">Черновики</span>
            <strong>{stats.drafts}</strong>
          </article>
        </section>

        <section className="card my-observations-panel">
          <div className="tabs-row" role="tablist" aria-label="Статусы наблюдений">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`tab-chip ${activeTab === tab.key ? "is-active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="empty-soft">Загрузка...</div>
          ) : items.length === 0 ? (
            <div className="empty-state-large">
              <div className="empty-state-large__icon">○</div>
              <h3>По этому статусу пока нет наблюдений</h3>
              <Link href="/observations/new" className="btn btn--primary">
                Создать первое наблюдение
              </Link>
            </div>
          ) : (
            <div className="my-observations-grid">
              {items.map((item) => (
                <article key={item.id} className="card my-observation-card">
                  <div className="my-observation-card__body">
                    <div className="my-observation-card__top">
                      <span className={getStatusClass(item.status)}>{getStatusLabel(item.status)}</span>
                      <span className="muted">
                        {new Date(item.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                    </div>

                    <h3>{item.title}</h3>

                    <div className="my-observation-card__meta">
                      <span>{item.category}</span>
                      <span>
                        {item.coordinates.lat.toFixed(4)}, {item.coordinates.lng.toFixed(4)}
                      </span>
                    </div>

                    <div className="my-observation-card__actions">
                      <Link href={`/observations/${item.id}`} className="btn btn--secondary btn--sm">
                        Открыть
                      </Link>

                      {(item.status === "draft" || item.status === "needs_revision") && (
                        <Link href="/observations/new" className="btn btn--primary btn--sm">
                          Доработать
                        </Link>
                      )}
                    </div>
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
