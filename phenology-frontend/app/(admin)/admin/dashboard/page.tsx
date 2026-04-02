export default function AdminDashboardPage() {
  const stats = [
    { label: "Всего наблюдений", value: 12480 },
    { label: "На проверке", value: 132 },
    { label: "Одобрено", value: 11800 },
    { label: "Отклонено", value: 548 },
  ];

  const recent = [
    {
      title: "Цветение берёзы",
      status: "pending",
      place: "Якутск",
    },
    {
      title: "Проталины",
      status: "approved",
      place: "Намский улус",
    },
    {
      title: "Ледоход",
      status: "pending",
      place: "Ленский район",
    },
  ];

  return (
    <div className="admin-dashboard">
      <section className="admin-stats">
        {stats.map((item) => (
          <article key={item.label} className="card admin-stat">
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <section className="card admin-section">
        <div className="admin-section__header">
          <h2>Последние наблюдения</h2>
        </div>

        <div className="admin-table">
          {recent.map((item) => (
            <div key={item.title} className="admin-row">
              <div>
                <strong>{item.title}</strong>
                <span>{item.place}</span>
              </div>

              <span
                className={`status ${
                  item.status === "pending"
                    ? "status--pending"
                    : "status--approved"
                }`}
              >
                {item.status === "pending" ? "На проверке" : "Одобрено"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}