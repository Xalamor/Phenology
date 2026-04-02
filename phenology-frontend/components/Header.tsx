"use client";

import { logout } from "@/lib/api/auth";
import {
    getNotifications,
    getUnreadNotificationsCount,
    markNotificationAsRead,
    type NotificationItem,
} from "@/lib/api/notifications";
import { useAuth } from "@/lib/auth/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function Header() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false);
  const notificationsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      setNotifications([]);
      setIsNotificationsOpen(false);
      return;
    }

    let cancelled = false;

    async function loadUnreadCount() {
      try {
        const data = await getUnreadNotificationsCount();
        if (!cancelled) {
          setUnreadCount(data.count);
        }
      } catch {
        if (!cancelled) {
          setUnreadCount(0);
        }
      }
    }

    loadUnreadCount();

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!isNotificationsOpen) {
      return;
    }

    let cancelled = false;

    async function loadNotifications() {
      setIsNotificationsLoading(true);

      try {
        const data = await getNotifications(10);
        if (!cancelled) {
          setNotifications(data.items);
        }
      } finally {
        if (!cancelled) {
          setIsNotificationsLoading(false);
        }
      }
    }

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [isNotificationsOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!notificationsRef.current) {
        return;
      }

      if (!notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  async function handleMarkNotificationRead(id: string): Promise<void> {
    await markNotificationAsRead(id);

    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="logo">
          Fenology
        </Link>

        <nav className="site-nav">
          <Link href="/observations">Наблюдения</Link>
          <Link href="/map">Карта</Link>
          <Link href="/knowledge">Справка</Link>
        </nav>

        <div className="site-auth">
          {loading ? (
            <span className="btn btn--ghost btn--sm" style={{ opacity: 0.5 }}>
              ...
            </span>
          ) : user ? (
            <>
              <div className="notifications-popover" ref={notificationsRef}>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setIsNotificationsOpen((prev) => !prev)}
                >
                  Уведомления{unreadCount > 0 ? ` (${unreadCount})` : ""}
                </button>

                {isNotificationsOpen ? (
                  <div className="notifications-popover__panel">
                    <div className="notifications-popover__header">
                      <strong>Уведомления</strong>
                    </div>

                    {isNotificationsLoading ? (
                      <p className="muted">Загрузка...</p>
                    ) : notifications.length === 0 ? (
                      <p className="muted">Пока нет уведомлений.</p>
                    ) : (
                      <div className="notifications-popover__list">
                        {notifications.map((item) => (
                          <article key={item.id} className="notifications-popover__item">
                            <div className="notifications-popover__item-head">
                              <strong>{item.title}</strong>
                              {!item.read ? <span className="badge badge--soft">new</span> : null}
                            </div>
                            <p>{item.message}</p>
                            <div className="notifications-popover__item-foot">
                              <span className="muted">
                                {new Date(item.createdAt).toLocaleString("ru-RU")}
                              </span>
                              {!item.read ? (
                                <button
                                  type="button"
                                  className="btn btn--secondary btn--sm"
                                  onClick={() => handleMarkNotificationRead(item.id)}
                                >
                                  Прочитано
                                </button>
                              ) : null}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <Link href="/profile" className="btn btn--ghost btn--sm">
                {user.displayName || user.email || "Профиль"}
              </Link>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleLogout}
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="btn btn--ghost btn--sm">
                Войти
              </Link>
              <Link
                href="/auth/register"
                className="btn btn--primary btn--sm"
              >
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
