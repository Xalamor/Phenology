"use client";

import { apiRequest } from "@/lib/api/http";
import { getMyProfile, updateMyProfile, type ProfileDto } from "@/lib/api/profile";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ProfileForm = {
  fullName: string;
  email: string;
  region: string;
  about: string;
  notificationsEmail: boolean;
  notificationsSeasonal: boolean;
  notificationsModeration: boolean;
};

type ObservationSummary = {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type MyObservationsResponse = {
  items: ObservationSummary[];
  total: number;
  page: number;
  limit: number;
};

const REGION_OPTIONS = [
  "Якутск",
  "Намский улус",
  "Хангаласский улус",
  "Мегино-Кангаласский улус",
  "Алданский район",
  "Нерюнгринский район",
  "Ленский район",
  "Другой регион",
];

const STATUS_LABELS: Record<string, string> = {
  approved: "Одобрено",
  pending: "На модерации",
  rejected: "Отклонено",
  needs_revision: "Требует доработки",
  draft: "Черновик",
};

function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileDto | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    fullName: "",
    email: "",
    region: "",
    about: "",
    notificationsEmail: true,
    notificationsSeasonal: true,
    notificationsModeration: true,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");
  const [recentObservations, setRecentObservations] = useState<ObservationSummary[]>([]);

  const initials = useMemo(() => getInitials(form.fullName), [form.fullName]);

  useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getMyProfile();

        setProfile(data);
        setForm({
          fullName: data.name || "",
          email: data.email || "",
          region: data.region || "",
          about: data.about || "",
          notificationsEmail: data.notificationsEmail ?? true,
          notificationsSeasonal: data.notificationsSeasonal ?? true,
          notificationsModeration: data.notificationsModeration ?? true,
        });

        const obs = await apiRequest<MyObservationsResponse>(
          "/my/observations?limit=5&sortBy=createdAt&sortOrder=desc",
          { auth: true }
        );
        setRecentObservations(obs.items);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Не удалось загрузить профиль";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  const setField = (
    field: keyof ProfileForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsSaved(false);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");
      setIsSaved(false);

      const updated = await updateMyProfile({
        name: form.fullName.trim(),
        region: form.region,
        about: form.about,
        notificationsEmail: form.notificationsEmail,
        notificationsSeasonal: form.notificationsSeasonal,
        notificationsModeration: form.notificationsModeration,
      });

      setProfile(updated);
      setForm((prev) => ({
        ...prev,
        fullName: updated.name || prev.fullName,
        email: updated.email || prev.email,
        region: updated.region || prev.region,
        about: updated.about || prev.about,
        notificationsEmail:
          updated.notificationsEmail ?? prev.notificationsEmail,
        notificationsSeasonal:
          updated.notificationsSeasonal ?? prev.notificationsSeasonal,
        notificationsModeration:
          updated.notificationsModeration ?? prev.notificationsModeration,
      }));

      setIsSaved(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Не удалось сохранить изменения";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="card" style={{ padding: 24 }}>
            Загрузка профиля...
          </div>
        </div>
      </main>
    );
  }

  if (error && !profile) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="card" style={{ padding: 24 }}>
            <h2>Не удалось загрузить профиль</h2>
            <p>{error}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="container">
        <section className="profile-hero">
          <div>
            <span className="eyebrow">Личный кабинет</span>
            <h1>Профиль пользователя</h1>
            <p>
              Здесь пользователь управляет своими данными, регионом наблюдений,
              уведомлениями и отслеживает личную активность в системе.
            </p>
          </div>

          <div className="profile-hero__actions">
            <Link href="/my/observations" className="btn btn--secondary">
              Мои наблюдения
            </Link>
            <Link href="/observations/new" className="btn btn--primary">
              Создать наблюдение
            </Link>
          </div>
        </section>

        <section className="profile-summary-grid">
          <article className="card profile-user-card">
            <div className="profile-user-card__top">
              <div className="profile-avatar">{initials}</div>
              <div>
                <h2>{form.fullName || "Пользователь"}</h2>
                <p>{form.email}</p>
              </div>
            </div>

            <div className="profile-user-card__meta">
              <div>
                <span className="profile-user-card__label">Роль</span>
                <strong>{profile?.role === "admin" ? "Администратор" : "Наблюдатель"}</strong>
              </div>
              <div>
                <span className="profile-user-card__label">Регион</span>
                <strong>{form.region || "Не указан"}</strong>
              </div>
              <div>
                <span className="profile-user-card__label">Статус</span>
                <strong>{profile?.status === "blocked" ? "Заблокирован" : "Активный участник"}</strong>
              </div>
            </div>
          </article>

          <article className="card profile-stat-card">
            <span className="profile-stat-card__label">Всего наблюдений</span>
            <strong>{profile?.stats?.totalObservations ?? 0}</strong>
            <p>Созданные записи, включая черновики и отправленные наблюдения.</p>
          </article>

          <article className="card profile-stat-card">
            <span className="profile-stat-card__label">Одобрено</span>
            <strong>{profile?.stats?.approvedObservations ?? 0}</strong>
            <p>Подтверждённые наблюдения, уже отображаемые в каталоге и на карте.</p>
          </article>

          <article className="card profile-stat-card">
            <span className="profile-stat-card__label">На проверке</span>
            <strong>{profile?.stats?.pendingObservations ?? 0}</strong>
            <p>Наблюдения, которые сейчас находятся в очереди модерации.</p>
          </article>
        </section>

        <div className="profile-layout">
          <section className="card profile-main-card">
            <div className="profile-section-header">
              <div>
                <span className="eyebrow">Настройки</span>
                <h2>Основная информация</h2>
              </div>
              <p>
                Эти данные используются в личном кабинете и для персонализации
                уведомлений.
              </p>
            </div>

            <form className="profile-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="fullName">Имя и фамилия</label>
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    disabled
                  />
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="region">Основной регион наблюдений</label>
                  <select
                    id="region"
                    value={form.region}
                    onChange={(e) => setField("region", e.target.value)}
                    disabled={isSaving}
                  >
                    <option value="">Выберите регион</option>
                    {REGION_OPTIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="about">О себе</label>
                  <textarea
                    id="about"
                    rows={5}
                    value={form.about}
                    onChange={(e) => setField("about", e.target.value)}
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="profile-section-header profile-section-header--inner">
                <div>
                  <span className="eyebrow">Уведомления</span>
                  <h2>Предпочтения</h2>
                </div>
                <p>
                  Пользователь может получать системные и сезонные уведомления.
                </p>
              </div>

              <div className="profile-switches">
                <label className="profile-switch">
                  <div>
                    <strong>Email-уведомления</strong>
                    <span>Получать важные системные сообщения на почту.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notificationsEmail}
                    onChange={(e) =>
                      setField("notificationsEmail", e.target.checked)
                    }
                    disabled={isSaving}
                  />
                </label>

                <label className="profile-switch">
                  <div>
                    <strong>Сезонные напоминания</strong>
                    <span>
                      Получать напоминания о вероятных природных событиях в
                      выбранном регионе.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notificationsSeasonal}
                    onChange={(e) =>
                      setField("notificationsSeasonal", e.target.checked)
                    }
                    disabled={isSaving}
                  />
                </label>

                <label className="profile-switch">
                  <div>
                    <strong>Статусы модерации</strong>
                    <span>
                      Получать уведомления, когда наблюдение одобрено,
                      отклонено или отправлено на доработку.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notificationsModeration}
                    onChange={(e) =>
                      setField("notificationsModeration", e.target.checked)
                    }
                    disabled={isSaving}
                  />
                </label>
              </div>

              {error && (
                <div style={{ marginTop: 16 }}>
                  <span className="form-error">{error}</span>
                </div>
              )}

              <div className="profile-form__actions">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isSaving}
                >
                  {isSaving ? "Сохраняем..." : "Сохранить изменения"}
                </button>
                {isSaved && (
                  <span className="profile-save-note">
                    Изменения сохранены.
                  </span>
                )}
              </div>
            </form>
          </section>

          <aside className="profile-sidebar">
            <section className="card profile-side-card">
              <div className="profile-section-header profile-section-header--compact">
                <div>
                  <span className="eyebrow">Достижения</span>
                  <h2>Активность</h2>
                </div>
              </div>

              <div className="profile-achievements">
                <div className="achievement-pill">
                  {profile?.stats?.approvedObservations ?? 0} подтверждённых записей
                </div>
                <div className="achievement-pill">
                  {profile?.stats?.categoriesCount ?? 0} категории наблюдений
                </div>
                <div className="achievement-pill">Регулярный участник</div>
              </div>
            </section>

            <section className="card profile-side-card">
              <div className="profile-section-header profile-section-header--compact">
                <div>
                  <span className="eyebrow">История</span>
                  <h2>Последние действия</h2>
                </div>
              </div>

              <div className="profile-activity-list">
                {recentObservations.length === 0 ? (
                  <p style={{ color: "var(--color-muted)", fontSize: 14 }}>
                    Пока нет наблюдений.
                  </p>
                ) : (
                  recentObservations.map((item) => (
                    <article
                      key={item.id}
                      className="profile-activity-item"
                    >
                      <div className="profile-activity-item__dot" />
                      <div>
                        <h3>{STATUS_LABELS[item.status] || item.status}</h3>
                        <p>{item.title}</p>
                        <span>
                          {new Date(item.createdAt).toLocaleDateString("ru-RU", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="card profile-side-card profile-side-card--accent">
              <span className="eyebrow eyebrow--light">Следующий шаг</span>
              <h2>Продолжить работу с наблюдениями</h2>
              <p>
                Перейдите к своим записям, чтобы проверить статусы модерации
                или дополнить черновики.
              </p>
              <Link href="/my/observations" className="btn btn--light">
                Открыть мои наблюдения
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}