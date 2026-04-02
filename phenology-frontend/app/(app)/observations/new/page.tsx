"use client";

import {
    type AiAnalysisResult,
    analyzeObservationImage,
    analyzeTempImage,
    confirmObservationImageAi,
    createObservation,
    type ExifDto,
    uploadObservationImages,
} from "@/lib/api/observations";
import { getReferenceCatalog, type ReferenceCatalogDto } from "@/lib/api/reference";
import { Map, Placemark, YMaps } from "@pbe/react-yandex-maps";
import Image from "next/image";
import Link from "next/link";
import { type ChangeEvent, useEffect, useMemo, useState } from "react";

type FormState = {
  category: string;
  eventType: string;
  title: string;
  description: string;
  observationDate: string;
  districtId: string;
  locality: string;
  latitude: string;
  longitude: string;
  photo: File | null;
  photoPreview: string;
};

type FormErrors = Partial<Record<keyof FormState, string>> & {
  submit?: string;
};

const EMPTY_FORM: FormState = {
  category: "",
  eventType: "",
  title: "",
  description: "",
  observationDate: "",
  districtId: "",
  locality: "",
  latitude: "",
  longitude: "",
  photo: null,
  photoPreview: "",
};

const YANDEX_MAPS_API_KEY = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY?.trim() || "";

type YandexMapClickEvent = {
  get: (name: "coords") => [number, number] | undefined;
};

export default function NewObservationPage() {
  const [catalog, setCatalog] = useState<ReferenceCatalogDto | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [activeStep, setActiveStep] = useState(1);

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [savedObservationId, setSavedObservationId] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AiAnalysisResult | null>(null);
  const [aiAccepted, setAiAccepted] = useState(false);
  const [exif, setExif] = useState<ExifDto>(null);

  useEffect(() => {
    async function loadCatalog(): Promise<void> {
      setLoadingCatalog(true);
      setErrors({});

      try {
        const data = await getReferenceCatalog();
        setCatalog(data);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить справочники";
        setErrors((prev) => ({ ...prev, submit: message }));
      } finally {
        setLoadingCatalog(false);
      }
    }

    loadCatalog();
  }, []);

  useEffect(() => {
    return () => {
      if (form.photoPreview) {
        URL.revokeObjectURL(form.photoPreview);
      }
    };
  }, [form.photoPreview]);

  const phenotypeOptions = useMemo(() => {
    if (!catalog || !form.category) {
      return [];
    }

    const category = catalog.categories.find((item) => item.name === form.category);
    if (!category) {
      return [];
    }

    return catalog.phenotypes.filter((item) => item.categorySlug === category.slug);
  }, [catalog, form.category]);

  const mapCenter = useMemo(() => {
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return [lat, lng] as [number, number];
    }

    return [62.0272, 129.7326] as [number, number];
  }, [form.latitude, form.longitude]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]): void {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "", submit: "" }));
  }

  function validateStep1(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.category) nextErrors.category = "Выберите категорию";
    if (!form.eventType) nextErrors.eventType = "Выберите фенотип";
    if (!form.title.trim()) nextErrors.title = "Введите заголовок";
    if (!form.description.trim()) nextErrors.description = "Введите описание";

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  }

  function validateStep2(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.locality.trim()) nextErrors.locality = "Укажите населенный пункт";

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      nextErrors.latitude = "Широта должна быть в диапазоне -90..90";
    }

    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      nextErrors.longitude = "Долгота должна быть в диапазоне -180..180";
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  }

  function validateBaseFields(): boolean {
    return validateStep1() && validateStep2();
  }

  function goNext(step: number): void {
    if (step === 1 && !validateStep1()) {
      return;
    }

    if (step === 2 && !validateStep2()) {
      return;
    }

    setActiveStep(step + 1);
  }

  async function detectMyLocation(): Promise<void> {
    if (!navigator.geolocation) {
      setErrors((prev) => ({ ...prev, submit: "Геолокация не поддерживается браузером" }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
      },
      (error) => {
        setErrors((prev) => ({ ...prev, submit: `Не удалось получить координаты: ${error.message}` }));
      }
    );
  }

  function onMapClick(event: YandexMapClickEvent): void {
    const coords = event?.get("coords") as [number, number] | undefined;

    if (!coords) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      latitude: coords[0].toFixed(6),
      longitude: coords[1].toFixed(6),
    }));
    setErrors((prev) => ({ ...prev, latitude: "", longitude: "" }));
  }

  function onPhotoChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (form.photoPreview) {
      URL.revokeObjectURL(form.photoPreview);
    }

    const preview = URL.createObjectURL(file);

    setForm((prev) => ({
      ...prev,
      photo: file,
      photoPreview: preview,
    }));

    setAiSuggestion(null);
    setAiAccepted(false);
    setExif(null);
    setSavedObservationId(null);
  }

  async function handleAnalyzePhoto(): Promise<void> {
    if (!form.photo) {
      setErrors((prev) => ({ ...prev, submit: "Сначала загрузите фото" }));
      return;
    }

    setIsAnalyzing(true);
    setErrors((prev) => ({ ...prev, submit: "" }));

    try {
      const data = await analyzeTempImage(form.photo);
      setAiSuggestion(data.result);
      setExif(data.exif);

      if (data.exif?.lat !== undefined && data.exif?.lng !== undefined) {
        setForm((prev) => ({
          ...prev,
          latitude: prev.latitude || String(data.exif?.lat),
          longitude: prev.longitude || String(data.exif?.lng),
        }));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка AI-анализа";
      setErrors((prev) => ({ ...prev, submit: message }));
    } finally {
      setIsAnalyzing(false);
    }
  }

  function applyAiSuggestion(): void {
    if (!aiSuggestion) {
      return;
    }

    setAiAccepted(true);

    setForm((prev) => ({
      ...prev,
      title: prev.title || aiSuggestion.speciesName,
      eventType: prev.eventType || aiSuggestion.phenophase,
      category: prev.category || (aiSuggestion.kingdom === "plant" ? "Растения" : "Животные"),
    }));
  }

  async function persistObservation(status: "draft" | "pending"): Promise<void> {
    if (!validateBaseFields()) {
      setActiveStep(1);
      return;
    }

    if (status === "pending" && !form.photo) {
      setErrors((prev) => ({ ...prev, submit: "Для отправки на модерацию нужно фото" }));
      setActiveStep(3);
      return;
    }

    const setLoading = status === "draft" ? setIsSavingDraft : setIsSubmitting;
    setLoading(true);
    setErrors((prev) => ({ ...prev, submit: "" }));

    try {
      const created = await createObservation({
        title: form.title,
        description: [
          form.description,
          form.eventType ? `Фенофаза: ${form.eventType}` : "",
          form.observationDate ? `Дата наблюдения: ${form.observationDate}` : "",
          form.locality ? `Локация: ${form.locality}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        category: form.category,
        coordinates: {
          lat: Number(form.latitude),
          lng: Number(form.longitude),
        },
        regionId: form.districtId || undefined,
        status,
      });

      setSavedObservationId(created.id);

      if (form.photo) {
        const uploaded = await uploadObservationImages(created.id, [form.photo]);

        if (!exif && uploaded.exifData[0]) {
          setExif(uploaded.exifData[0]);
        }

        if (aiAccepted) {
          const analysis = await analyzeObservationImage(created.id, 0);
          await confirmObservationImageAi(created.id, 0, true, analysis.speciesName);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось сохранить наблюдение";
      setErrors((prev) => ({ ...prev, submit: message }));
      return;
    } finally {
      setLoading(false);
    }
  }

  const stepCompleted = {
    1: Boolean(form.category && form.eventType && form.title.trim() && form.description.trim()),
    2: Boolean(form.locality.trim() && form.latitude.trim() && form.longitude.trim()),
    3: Boolean(form.photo || aiSuggestion),
    4: Boolean(savedObservationId),
  };

  return (
    <main className="observation-new-page">
      <div className="container">
        <section className="observation-new-header">
          <div>
            <span className="eyebrow">Новое наблюдение</span>
            <h1>Создание наблюдения</h1>
          </div>
          <Link href="/my/observations" className="btn btn--secondary">
            Мои наблюдения
          </Link>
        </section>

        <section className="wizard-shell card">
          {loadingCatalog ? (
            <p>Загрузка справочников...</p>
          ) : (
            <div className="wizard-stack">
              <article className={`wizard-step-card ${activeStep === 1 ? "is-active" : ""}`}>
                <button type="button" className="wizard-step-toggle" onClick={() => setActiveStep(1)}>
                  <span>Шаг 1</span>
                  <strong>Категория и описание</strong>
                  <em>{stepCompleted[1] ? "Готово" : "Заполните поля"}</em>
                </button>

                {activeStep === 1 && (
                  <div className="wizard-step-content">
                    <div className="form-grid">
                      <div className="form-field">
                        <label htmlFor="category">Категория</label>
                        <select
                          id="category"
                          value={form.category}
                          onChange={(e) => {
                            setField("category", e.target.value);
                            setField("eventType", "");
                          }}
                        >
                          <option value="">Выберите категорию</option>
                          {catalog?.categories.map((item) => (
                            <option key={item.slug} value={item.name}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                        {errors.category && <span className="form-error">{errors.category}</span>}
                      </div>

                      <div className="form-field">
                        <label htmlFor="eventType">Фенофаза</label>
                        <select
                          id="eventType"
                          value={form.eventType}
                          onChange={(e) => setField("eventType", e.target.value)}
                        >
                          <option value="">Выберите фенотип</option>
                          {phenotypeOptions.map((item) => (
                            <option key={item.slug} value={item.name}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                        {errors.eventType && <span className="form-error">{errors.eventType}</span>}
                      </div>

                      <div className="form-field">
                        <label htmlFor="districtId">Улус</label>
                        <select
                          id="districtId"
                          value={form.districtId}
                          onChange={(e) => setField("districtId", e.target.value)}
                        >
                          <option value="">Не выбран</option>
                          {catalog?.districts.map((item) => (
                            <option key={item.id} value={String(item.id)}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label htmlFor="observationDate">Дата наблюдения</label>
                        <input
                          id="observationDate"
                          type="date"
                          value={form.observationDate}
                          onChange={(e) => setField("observationDate", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="title">Заголовок</label>
                      <input
                        id="title"
                        value={form.title}
                        onChange={(e) => setField("title", e.target.value)}
                        placeholder="Например, Начало цветения березы"
                      />
                      {errors.title && <span className="form-error">{errors.title}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="description">Описание</label>
                      <textarea
                        id="description"
                        value={form.description}
                        onChange={(e) => setField("description", e.target.value)}
                        rows={4}
                        placeholder="Опишите наблюдение"
                      />
                      {errors.description && <span className="form-error">{errors.description}</span>}
                    </div>

                    <div className="wizard-inline-actions">
                      <button type="button" className="btn btn--primary" onClick={() => goNext(1)}>
                        Далее: Локация
                      </button>
                    </div>
                  </div>
                )}
              </article>

              <article className={`wizard-step-card ${activeStep === 2 ? "is-active" : ""}`}>
                <button type="button" className="wizard-step-toggle" onClick={() => setActiveStep(2)}>
                  <span>Шаг 2</span>
                  <strong>Локация и метка на карте</strong>
                  <em>{stepCompleted[2] ? "Готово" : "Укажите координаты"}</em>
                </button>

                {activeStep === 2 && (
                  <div className="wizard-step-content">
                    <div className="form-field">
                      <label htmlFor="locality">Населенный пункт</label>
                      <input
                        id="locality"
                        value={form.locality}
                        onChange={(e) => setField("locality", e.target.value)}
                        placeholder="Якутск"
                      />
                      {errors.locality && <span className="form-error">{errors.locality}</span>}
                    </div>

                    <div className="form-grid form-grid--coords">
                      <div className="form-field">
                        <label htmlFor="latitude">Широта</label>
                        <input
                          id="latitude"
                          value={form.latitude}
                          onChange={(e) => setField("latitude", e.target.value)}
                          placeholder="62.0355"
                        />
                        {errors.latitude && <span className="form-error">{errors.latitude}</span>}
                      </div>

                      <div className="form-field">
                        <label htmlFor="longitude">Долгота</label>
                        <input
                          id="longitude"
                          value={form.longitude}
                          onChange={(e) => setField("longitude", e.target.value)}
                          placeholder="129.6755"
                        />
                        {errors.longitude && <span className="form-error">{errors.longitude}</span>}
                      </div>
                    </div>

                    <div className="wizard-inline-actions">
                      <button type="button" className="btn btn--secondary btn--sm" onClick={detectMyLocation}>
                        Взять GPS из браузера
                      </button>
                    </div>

                    <div className="picker-map-wrap">
                      {YANDEX_MAPS_API_KEY ? (
                        <>
                          <YMaps query={{ lang: "ru_RU", apikey: YANDEX_MAPS_API_KEY }}>
                            <Map
                              width="100%"
                              height={320}
                              defaultState={{ center: mapCenter, zoom: 8 }}
                              state={{ center: mapCenter, zoom: 8 }}
                              onClick={onMapClick}
                            >
                              {form.latitude && form.longitude ? (
                                <Placemark
                                  geometry={[Number(form.latitude), Number(form.longitude)]}
                                  options={{ preset: "islands#greenDotIcon" }}
                                />
                              ) : null}
                            </Map>
                          </YMaps>
                          <p className="picker-map-note">Кликните по карте, чтобы поставить метку и заполнить координаты.</p>
                        </>
                      ) : (
                        <div className="form-error">
                          Карта недоступна: укажите NEXT_PUBLIC_YANDEX_MAPS_API_KEY в .env.local.
                        </div>
                      )}
                    </div>

                    <div className="wizard-inline-actions">
                      <button type="button" className="btn btn--secondary" onClick={() => setActiveStep(1)}>
                        Назад
                      </button>
                      <button type="button" className="btn btn--primary" onClick={() => goNext(2)}>
                        Далее: Фото и AI
                      </button>
                    </div>
                  </div>
                )}
              </article>

              <article className={`wizard-step-card ${activeStep === 3 ? "is-active" : ""}`}>
                <button type="button" className="wizard-step-toggle" onClick={() => setActiveStep(3)}>
                  <span>Шаг 3</span>
                  <strong>AI-подсказка и фото</strong>
                  <em>{stepCompleted[3] ? "Готово" : "Загрузите фото и анализ"}</em>
                </button>

                {activeStep === 3 && (
                  <div className="wizard-step-content">
                    <div className="ai-panel card ai-panel--boxed">
                      <div className="ai-panel__header">
                        <div>
                          <h3>AI-подсказка</h3>
                          <p>Запустите анализ, затем при желании примените подсказку в форму.</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={handleAnalyzePhoto}
                          disabled={isAnalyzing || !form.photo}
                        >
                          {isAnalyzing ? "Анализируем..." : "Запустить анализ"}
                        </button>
                      </div>

                      {aiSuggestion ? (
                        <div className="ai-suggestion card">
                          <div className="ai-suggestion__row">
                            <div>
                              <span className="eyebrow">Распознавание</span>
                              <h4>{aiSuggestion.speciesName}</h4>
                              <p>{aiSuggestion.speciesLatin}</p>
                            </div>
                            <div className="confidence-pill">{Math.round(aiSuggestion.confidence)}%</div>
                          </div>

                          <div className="ai-suggestion__meta">
                            <div>
                              <span className="ai-label">Фенофаза</span>
                              <strong>{aiSuggestion.phenophase}</strong>
                            </div>
                            <div>
                              <span className="ai-label">Царство</span>
                              <strong>{aiSuggestion.kingdom}</strong>
                            </div>
                            <div>
                              <span className="ai-label">Размер</span>
                              <strong>
                                {aiSuggestion.estimatedSizeCm === null ? "не определен" : `${aiSuggestion.estimatedSizeCm} см`}
                              </strong>
                            </div>
                          </div>

                          <p>{aiSuggestion.description}</p>

                          <div className="ai-suggestion__actions">
                            <button type="button" className="btn btn--secondary" onClick={applyAiSuggestion}>
                              Применить в форму
                            </button>
                            <span className="muted">{aiAccepted ? "Подсказка применена" : "Можно изменить вручную"}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="empty-soft">После анализа здесь появится результат.</div>
                      )}
                    </div>

                    <div className="upload-panel card ai-panel--boxed">
                      <label className="upload-dropzone">
                        <input type="file" accept="image/*" onChange={onPhotoChange} />
                        <span className="upload-dropzone__title">Загрузите фото наблюдения</span>
                        <span className="upload-dropzone__meta">JPG/PNG/WEBP</span>
                      </label>

                      {form.photoPreview ? (
                        <div className="upload-preview">
                          <Image src={form.photoPreview} alt="Превью" width={1200} height={800} unoptimized />
                        </div>
                      ) : null}

                      {exif ? (
                        <div className="empty-soft">
                          <strong>EXIF:</strong>{" "}
                          {exif.lat !== undefined && exif.lng !== undefined
                            ? `GPS ${exif.lat.toFixed(5)}, ${exif.lng.toFixed(5)}`
                            : "GPS не найден"}
                          {exif.date ? ` • Дата: ${new Date(exif.date).toLocaleString("ru-RU")}` : ""}
                        </div>
                      ) : null}
                    </div>

                    <div className="wizard-inline-actions">
                      <button type="button" className="btn btn--secondary" onClick={() => setActiveStep(2)}>
                        Назад
                      </button>
                      <button type="button" className="btn btn--primary" onClick={() => setActiveStep(4)}>
                        Далее: Сохранение
                      </button>
                    </div>
                  </div>
                )}
              </article>

              <article className={`wizard-step-card ${activeStep === 4 ? "is-active" : ""}`}>
                <button type="button" className="wizard-step-toggle" onClick={() => setActiveStep(4)}>
                  <span>Шаг 4</span>
                  <strong>Проверка и сохранение</strong>
                  <em>{stepCompleted[4] ? "Сохранено" : "Выберите действие"}</em>
                </button>

                {activeStep === 4 && (
                  <div className="wizard-step-content">
                    <div className="review-grid">
                      <div className="review-block">
                        <span className="eyebrow">Категория</span>
                        <h3>{form.category || "—"}</h3>
                        <p>{form.eventType || "—"}</p>
                      </div>

                      <div className="review-block">
                        <span className="eyebrow">Заголовок</span>
                        <h3>{form.title || "—"}</h3>
                        <p>{form.observationDate || "Дата не указана"}</p>
                      </div>

                      <div className="review-block review-block--full">
                        <span className="eyebrow">Локация</span>
                        <p>
                          {form.locality || "—"} • {form.latitude || "—"}, {form.longitude || "—"}
                        </p>
                      </div>
                    </div>

                    {errors.submit ? <div className="form-error">{errors.submit}</div> : null}

                    {savedObservationId ? (
                      <div className="empty-soft">
                        Наблюдение сохранено. Можно создать следующее.
                      </div>
                    ) : null}

                    <div className="wizard-actions">
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => setActiveStep(3)}
                        disabled={isSavingDraft || isSubmitting}
                      >
                        Назад
                      </button>

                      <div className="wizard-actions__right">
                        <button
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => persistObservation("draft")}
                          disabled={isSavingDraft || isSubmitting}
                        >
                          {isSavingDraft ? "Сохраняем..." : "Сохранить как черновик"}
                        </button>

                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => persistObservation("pending")}
                          disabled={isSubmitting || isSavingDraft}
                        >
                          {isSubmitting ? "Отправляем..." : "Отправить на модерацию"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
