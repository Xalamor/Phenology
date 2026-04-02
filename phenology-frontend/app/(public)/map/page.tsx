"use client";

import { getMapHeat, getMapObservations, type MapFeature } from "@/lib/api/observations";
import { Map, Placemark, YMaps } from "@pbe/react-yandex-maps";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Mode = "points" | "heat";

const CATEGORY_OPTIONS = ["", "Растения", "Животные", "Погода", "Водоемы", "Почва"];
const YANDEX_MAPS_API_KEY = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY?.trim() || "";

function statusLabel(mode: Mode): string {
  if (mode === "points") {
    return "Точки наблюдений";
  }
  return "Тепловая агрегация";
}

export default function MapPage() {
  const [mode, setMode] = useState<Mode>("points");
  const [category, setCategory] = useState("");
  const [features, setFeatures] = useState<MapFeature[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData(): Promise<void> {
      setIsLoading(true);
      setError("");

      try {
        const response =
          mode === "points"
            ? await getMapObservations({ category: category || undefined })
            : await getMapHeat(category || undefined);

        setFeatures(response.features);
        setSelectedIndex(0);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Не удалось загрузить данные карты";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [mode, category]);

  const selected = useMemo(() => {
    return features[selectedIndex] || null;
  }, [features, selectedIndex]);

  const center = selected
    ? [selected.geometry.coordinates[1], selected.geometry.coordinates[0]]
    : [62.0272, 129.7326];

  return (
    <main className="map-page">
      <div className="container">
        <section className="map-page__hero">
          <div>
            <span className="eyebrow">Карта наблюдений</span>
            <h1>Карта</h1>
          </div>

          <div className="map-page__hero-actions">
            <Link href="/observations" className="btn btn--secondary">
              Наблюдения
            </Link>
            <Link href="/observations/new" className="btn btn--primary">
              Добавить наблюдение
            </Link>
          </div>
        </section>

        <section className="map-dashboard">
          <aside className="card map-sidebar">
            <div className="map-sidebar__header">
              <span className="eyebrow">Фильтры</span>
              <h2>Параметры</h2>
            </div>

            <div className="form-stack">
              <div className="form-field">
                <label htmlFor="mode">Режим</label>
                <select id="mode" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                  <option value="points">Точки наблюдений</option>
                  <option value="heat">Тепловая агрегация</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="category">Категория</label>
                <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Все категории</option>
                  {CATEGORY_OPTIONS.filter(Boolean).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="map-mini-stat">
                <span>Показывается</span>
                <strong>
                  {features.length} • {statusLabel(mode)}
                </strong>
              </div>
            </div>

            {error ? <div className="form-error">{error}</div> : null}
          </aside>

          <section className="card map-main-card">
            <div className="map-main-card__header">
              <div>
                <span className="eyebrow">Яндекс Карты</span>
                <h2>{statusLabel(mode)}</h2>
              </div>
            </div>

            <div className="map-canvas map-canvas--clean">
              {YANDEX_MAPS_API_KEY ? (
                <YMaps query={{ lang: "ru_RU", apikey: YANDEX_MAPS_API_KEY }}>
                  <Map
                    width="100%"
                    height={520}
                    state={{ center: center as [number, number], zoom: 7 }}
                    defaultState={{ center: [62.0272, 129.7326], zoom: 6 }}
                  >
                    {features.map((feature, index) => {
                      const lat = feature.geometry.coordinates[1];
                      const lng = feature.geometry.coordinates[0];
                      const title = feature.properties.title || feature.properties.category || "Наблюдение";
                      const count = feature.properties.count;

                      return (
                        <Placemark
                          key={`${feature.properties.id || feature.properties.category || "marker"}-${index}`}
                          geometry={[lat, lng]}
                          options={{
                            preset: mode === "heat" ? "islands#orangeCircleDotIcon" : "islands#greenDotIcon",
                          }}
                          properties={{
                            iconCaption: mode === "heat" && typeof count === "number" ? String(count) : undefined,
                            balloonContentHeader: title,
                            balloonContentBody: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
                          }}
                          onClick={() => setSelectedIndex(index)}
                        />
                      );
                    })}
                  </Map>
                </YMaps>
              ) : (
                <div className="form-error">
                  Карта недоступна: укажите NEXT_PUBLIC_YANDEX_MAPS_API_KEY в .env.local.
                </div>
              )}
            </div>

            {!isLoading && features.length === 0 ? (
              <p className="muted">Нет наблюдений с координатами для выбранного фильтра.</p>
            ) : null}
          </section>
        </section>
      </div>
    </main>
  );
}
