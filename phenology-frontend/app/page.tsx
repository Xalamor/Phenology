import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  const stats = [
    { value: "12 480+", label: "наблюдений собрано" },
    { value: "1 230+", label: "активных участников" },
    { value: "34", label: "населённых пункта охвачено" },
  ];

  const steps = [
    {
      title: "Зафиксируйте явление",
      description:
        "Заметили цветение, первый снег, появление листьев или другое сезонное изменение — создайте наблюдение.",
    },
    {
      title: "Добавьте фото и локацию",
      description:
        "Приложите изображение, укажите дату и отметьте место на карте, чтобы наблюдение было полезным для анализа.",
    },
    {
      title: "Отправьте на проверку",
      description:
        "После модерации наблюдение попадает в общую карту и становится частью исследовательской базы данных.",
    },
  ];

  const observations = [
    {
      id: "1",
      title: "Первое цветение берёзы",
      place: "Якутск",
      date: "1 апреля 2026",
      tag: "Растения",
      description:
        "На южном склоне появились первые серёжки, почки заметно раскрылись.",
    },
    {
      id: "2",
      title: "Первые устойчивые проталины",
      place: "Намский улус",
      date: "30 марта 2026",
      tag: "Сезонные изменения",
      description:
        "На открытых участках почвы появились большие проталины после нескольких тёплых дней.",
    },
    {
      id: "3",
      title: "Появление талой воды у берега",
      place: "Покровск",
      date: "29 марта 2026",
      tag: "Водоёмы",
      description:
        "Вдоль кромки реки появились первые участки открытой воды и рыхлого льда.",
    },
  ];

  return (
    <main>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <Image
                src="/logo.svg"
                alt="Phenology Platform"
                width={44}
                height={44}
                priority
              />
              <div>
                <span className="eyebrow" style={{ display: "block" }}>
                  Phenology Platform
                </span>
                <span className="muted">Фенологические наблюдения Якутии</span>
              </div>
            </div>

            <h1 className="hero__title">
              Платформа для сбора и анализа сезонных изменений природы
            </h1>
            <p className="hero__description">
              Пользователи фиксируют природные явления, прикладывают фото и
              координаты, а система помогает собирать качественные данные для
              карты, аналитики и исследований.
            </p>

            <div className="hero__actions">
              <Link className="btn btn--primary" href="/observations/new">
                Создать наблюдение
              </Link>
              <Link className="btn btn--secondary" href="/map">
                Смотреть карту
              </Link>
            </div>

            <div className="hero__note">
              Фото • Геолокация • Модерация • AI-подсказки
            </div>
          </div>

          <div className="hero__panel card" style={{ overflow: "hidden" }}>
            <div className="hero-card">
              <div
                className="hero-card__image"
                style={{
                  position: "relative",
                  minHeight: 280,
                  borderRadius: 20,
                  overflow: "hidden",
                }}
              >
                <Image
                  src="/hero-phenology.jpg"
                  alt="Фенологическое наблюдение в природе"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  style={{ objectFit: "cover" }}
                />
              </div>

              <div className="hero-card__content">
                <div className="hero-card__top">
                  <span className="badge">Новое наблюдение</span>
                  <span className="muted">Сегодня</span>
                </div>
                <h3>Первые признаки цветения</h3>
                <p>
                  Пользователь загружает фотографию, отмечает точку на карте и
                  отправляет запись на проверку.
                </p>
                <div className="hero-card__meta">
                  <span>Якутск</span>
                  <span>Растения</span>
                  <span>AI: определение объекта</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Ключевые показатели</span>
            <h2>Что даёт система уже на базовом уровне</h2>
            <p>
              Платформа объединяет полевые наблюдения, фотографии, координаты и
              верификацию данных в едином интерфейсе.
            </p>
          </div>

          <div className="stats-grid">
            {stats.map((item) => (
              <article className="card stat-card" key={item.label}>
                <div className="stat-card__value">{item.value}</div>
                <div className="stat-card__label">{item.label}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Как это работает</span>
            <h2>Простой сценарий для наблюдателя</h2>
            <p>
              Мы делаем интерфейс таким, чтобы отправить наблюдение можно было
              быстро и без лишней нагрузки.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((step, index) => (
              <article className="card step-card" key={step.title}>
                <div className="step-card__number">0{index + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading section-heading--row">
            <div>
              <span className="eyebrow">Последние наблюдения</span>
              <h2>Примеры записей, которые видит пользователь</h2>
            </div>
            <Link className="text-link" href="/observations">
              Перейти в каталог
            </Link>
          </div>

          <div className="observation-grid">
            {observations.map((item) => (
              <article className="card observation-card" key={item.id}>
                <div
                  className="observation-card__image"
                  style={{
                    position: "relative",
                    minHeight: 180,
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src="/hero-phenology.jpg"
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className="observation-card__body">
                  <div className="observation-card__top">
                    <span className="badge badge--soft">{item.tag}</span>
                    <span className="muted">{item.date}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <div className="observation-card__place">{item.place}</div>
                  <p>{item.description}</p>
                  <Link className="text-link" href={`/observations/${item.id}`}>
                    Открыть карточку
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container map-preview">
          <div className="map-preview__content">
            <span className="eyebrow">Карта наблюдений</span>
            <h2>Пространственная картина сезонных изменений</h2>
            <p>
              Подтверждённые записи отображаются на карте, что позволяет видеть
              распределение наблюдений по территории и анализировать динамику по
              районам.
            </p>
            <Link className="btn btn--primary" href="/map">
              Открыть карту
            </Link>
          </div>

          <div className="map-preview__panel card">
            <div className="map-placeholder">
              <div className="map-marker map-marker--one" />
              <div className="map-marker map-marker--two" />
              <div className="map-marker map-marker--three" />
              <div className="map-lines" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--accent">
        <div className="container cta-block">
          <div>
            <span className="eyebrow eyebrow--light">Участие в проекте</span>
            <h2>Помогите собрать живую картину природных изменений</h2>
            <p>
              Чем больше наблюдений собирает система, тем ценнее она становится
              для исследовательских и образовательных задач.
            </p>
          </div>

          <div className="cta-block__actions">
            <Link className="btn btn--light" href="/auth/register">
              Зарегистрироваться
            </Link>
            <Link className="btn btn--ghost-light" href="/knowledge">
              Узнать, как наблюдать правильно
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}