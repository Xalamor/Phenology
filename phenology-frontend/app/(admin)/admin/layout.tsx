import Link from "next/link";
import "../../globals.css";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__logo">
          <Link href="/admin/dashboard">Admin Panel</Link>
        </div>

        <nav className="admin-nav">
          <Link href="/admin/dashboard">Дашборд</Link>
          <Link href="/admin/moderation">Модерация</Link>
          <Link href="/admin/users">Пользователи</Link>
          <Link href="/admin/analytics">Аналитика</Link>
        </nav>

        <div className="admin-sidebar__footer">
          <Link href="/" className="text-link">
            ← Вернуться на сайт
          </Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div>
            <span className="eyebrow">Админка</span>
            <h1>Управление системой</h1>
          </div>

          <div className="admin-header__actions">
            <span className="admin-user">Администратор</span>
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}