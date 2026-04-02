export default function AdminAnalyticsPage() {
  const kpis = [
    {
      label: "Всего наблюдений",
      value: "12 480",
      delta: "+8.4% за 30 дней",
    },
    {
      label: "Одобрено",
      value: "11 800",
      delta: "94.5% от всех записей",
    },
    {
      label: "На проверке",
      value: "132",
      delta: "Очередь модерации",
    },
    {
      label: "Активных наблюдателей",
      value: "1 230",
      delta: "+112 новых пользователей",
    },
  ];

  const categoryData = [
    { name: "Растения", value: 46, width: "46%" },
    { name: "Сезонные изменения", value: 24, width: "24%" },
    { name: "Водоёмы", value: 17, width: "17%" },
    { name: "Погодные явления", value: 9, width: "9%" },
    { name: "Животные", value: 4, width: "4%" },
  ];

  const regions = [
    { name: "Якутск", observations: 3240, approved: "95%", trend: "Высокая активность" },
    { name: "Намский улус", observations: 1840, approved: "93%", trend: "Стабильный рост" },
    { name: "Мегино-Кангаласский улус", observations: 1320, approved: "92%", trend: "Умеренный рост" },
    { name: "Ленский район", observations: 980, approved: "90%", trend: "Нерегулярная активность" },
  ];

  const timeline = [
    { month: "Ноя", value: 32, height: "32%" },
    { month: "Дек", value: 28, height: "28%" },
    { month: "Янв", value: 36, height: "36%" },
    { month: "Фев", value: 42, height: "42%" },
    { month: "Мар", value: 74, height: "74%" },
    { month: "Апр", value: 92, height: "92%" },
  ];

  const insights = [
    "Основной объём записей поступает по категории «Растения», что типично для весеннего сезона.",
    "Наибольшая концентрация наблюдений фиксируется в Якутске и ближайших районах с высокой пользовательской активностью.",
    "Очередь модерации небольшая относительно общего потока, значит текущая пропускная способность админки достаточна.",
    "Весной наблюдается резкий рост по фенологическим событиям, связанным с таянием снега, открытой водой и началом цветения.",
  ];

  return (
    <div className="admin-analytics-page">
      <section className="admin-section__header">
        <div>
          <span className="eyebrow">Аналитика</span>
          <h2>Сводка по данным платформы</h2>
        </div>
        <p>
          Экран предназначен для быстрой оценки качества данных, пользовательской
          активности, загрузки модерации и структуры наблюдений по категориям и регионам.
        </p>
      </section>

      <section className="admin-analytics-kpis">
        {kpis.map((item) => (
          <article key={item.label} className="card admin-analytics-kpi">
            <span className="admin-analytics-kpi__label">{item.label}</span>
            <strong>{item.value}</strong>
            <p>{item.delta}</p>
          </article>
        ))}
      </section>

      <section className="admin-analytics-grid">
        <article className="card admin-analytics-panel">
          <div className="admin-analytics-panel__header">
            <div>
              <span className="eyebrow">Динамика</span>
              <h3>Объём наблюдений по месяцам</h3>
            </div>
            <span className="map-chip">MVP chart</span>
          </div>

          <div className="admin-chart">
            {timeline.map((item) => (
              <div key={item.month} className="admin-chart__item">
                <div className="admin-chart__bar-wrap">
                  <div
                    className="admin-chart__bar"
                    style={{ height: item.height }}
                    title={`${item.value}%`}
                  />
                </div>
                <span className="admin-chart__label">{item.month}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card admin-analytics-panel">
          <div className="admin-analytics-panel__header">
            <div>
              <span className="eyebrow">Структура данных</span>
              <h3>Распределение по категориям</h3>
            </div>
          </div>

          <div className="admin-category-list">
            {categoryData.map((item) => (
              <div key={item.name} className="admin-category-list__item">
                <div className="admin-category-list__top">
                  <span>{item.name}</span>
                  <strong>{item.value}%</strong>
                </div>
                <div className="admin-category-list__track">
                  <div
                    className="admin-category-list__fill"
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="admin-analytics-grid admin-analytics-grid--wide">
        <article className="card admin-analytics-panel">
          <div className="admin-analytics-panel__header">
            <div>
              <span className="eyebrow">Регионы</span>
              <h3>Активность по территориям</h3>
            </div>
          </div>

          <div className="admin-region-table">
            <div className="admin-region-table__head">
              <span>Регион</span>
              <span>Наблюдения</span>
              <span>Доля одобрения</span>
              <span>Тренд</span>
            </div>

            {regions.map((region) => (
              <div key={region.name} className="admin-region-table__row">
                <strong>{region.name}</strong>
                <span>{region.observations}</span>
                <span>{region.approved}</span>
                <span>{region.trend}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card admin-analytics-panel">
          <div className="admin-analytics-panel__header">
            <div>
              <span className="eyebrow">Инсайты</span>
              <h3>Ключевые выводы</h3>
            </div>
          </div>

          <div className="admin-insights">
            {insights.map((item, index) => (
              <article key={item} className="admin-insight-item">
                <div className="admin-insight-item__number">0{index + 1}</div>
                <p>{item}</p>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}