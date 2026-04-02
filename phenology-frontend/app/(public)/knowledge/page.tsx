import Link from "next/link";

const GUIDES = [
  {
    title: "Что считать фенологическим наблюдением",
    description:
      "Краткое объяснение, какие природные явления можно фиксировать в системе и почему они важны для анализа сезонных изменений.",
  },
  {
    title: "Как делать качественные фотографии",
    description:
      "Рекомендации по ракурсу, освещению и деталям кадра, чтобы запись была полезна для модерации и AI-анализа.",
  },
  {
    title: "Как правильно указывать координаты",
    description:
      "Базовые правила выбора точки наблюдения, работы с картой и привязки события к реальной местности.",
  },
];

const EXAMPLES = [
  {
    title: "Удачная запись",
    text: "Есть чёткое фото, понятное описание, указана точная дата и координаты, а событие относится к конкретной фазе сезонного изменения.",
  },
  {
    title: "Слабая запись",
    text: "Нет ясного объекта на фото, описание слишком общее, не указана локация или непонятно, что именно наблюдал пользователь.",
  },
  {
    title: "Что улучшить",
    text: "Добавить второй кадр, уточнить место наблюдения, сократить лишний текст и описать конкретные визуальные признаки явления.",
  },
];

const FAQ = [
  {
    question: "Какие явления можно добавлять в систему?",
    answer:
      "Подходят наблюдения за растениями, водоёмами, погодными и сезонными изменениями: цветение, появление листьев, первый снег, ледоход, проталины и другие подобные события.",
  },
  {
    question: "Можно ли отправить наблюдение без AI-подсказки?",
    answer:
      "Да. AI — это вспомогательный инструмент. Пользователь может заполнить данные вручную и отправить запись на модерацию без автоматического распознавания.",
  },
  {
    question: "Почему наблюдение не появилось сразу в каталоге?",
    answer:
      "После отправки запись получает статус проверки. Сначала модератор оценивает корректность данных, и только потом запись становится публичной.",
  },
  {
    question: "Что делать, если координаты указаны неточно?",
    answer:
      "Лучше открыть карту и выбрать точку вручную. Если запись уже отправлена, её можно отредактировать или доработать после замечания модератора.",
  },
];

export default function KnowledgePage() {
  return (
    <main className="knowledge-page">
      <div className="container">
        <section className="knowledge-hero">
          <div>
            <span className="eyebrow">Справка и методика</span>
            <h1>Как работать с фенологическими наблюдениями</h1>
            <p>
              Этот раздел помогает пользователю понять, какие данные стоит
              собирать, как корректно оформлять наблюдение и что влияет на
              качество записи в системе.
            </p>
          </div>

          <div className="knowledge-hero__actions">
            <Link href="/observations/new" className="btn btn--primary">
              Создать наблюдение
            </Link>
            <Link href="/observations" className="btn btn--secondary">
              Смотреть каталог
            </Link>
          </div>
        </section>

        <section className="knowledge-grid">
          {GUIDES.map((item) => (
            <article key={item.title} className="card knowledge-card">
              <span className="eyebrow">Раздел</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </section>

        <section className="knowledge-section">
          <div className="knowledge-section__header">
            <div>
              <span className="eyebrow">Методика</span>
              <h2>Как оформить хорошее наблюдение</h2>
            </div>
            <p>
              Качественная запись — это не длинный текст, а точное и понятное
              описание природного явления, подтверждённое фото и локацией.
            </p>
          </div>

          <div className="knowledge-steps">
            <article className="card knowledge-step">
              <div className="knowledge-step__number">01</div>
              <h3>Определите объект наблюдения</h3>
              <p>
                Перед заполнением формы нужно понять, что именно вы наблюдаете:
                растение, водный объект, снег, проталины, ледоход или другое
                сезонное изменение.
              </p>
            </article>

            <article className="card knowledge-step">
              <div className="knowledge-step__number">02</div>
              <h3>Сделайте понятное фото</h3>
              <p>
                На изображении должен быть хорошо различим основной объект.
                Избегайте слишком дальних кадров, сильного размытия и тёмных
                снимков без деталей.
              </p>
            </article>

            <article className="card knowledge-step">
              <div className="knowledge-step__number">03</div>
              <h3>Укажите место и дату</h3>
              <p>
                Пространственная и временная точность критически важны. Даже
                хорошее фото теряет ценность, если неизвестно, где и когда оно
                сделано.
              </p>
            </article>

            <article className="card knowledge-step">
              <div className="knowledge-step__number">04</div>
              <h3>Опишите визуальные признаки</h3>
              <p>
                Лучше писать конкретно: появились серёжки, открылся лёд у
                берега, появились проталины, чем использовать слишком общие
                формулировки.
              </p>
            </article>
          </div>
        </section>

        <section className="knowledge-section">
          <div className="knowledge-section__header">
            <div>
              <span className="eyebrow">Примеры</span>
              <h2>Чем отличается сильная запись от слабой</h2>
            </div>
          </div>

          <div className="knowledge-examples">
            {EXAMPLES.map((item) => (
              <article key={item.title} className="card knowledge-example">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="knowledge-section">
          <div className="knowledge-section__header">
            <div>
              <span className="eyebrow">Частые вопросы</span>
              <h2>FAQ по работе с системой</h2>
            </div>
          </div>

          <div className="knowledge-faq">
            {FAQ.map((item) => (
              <article key={item.question} className="card knowledge-faq-item">
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="knowledge-cta card">
          <div>
            <span className="eyebrow">Практика</span>
            <h2>Готовы добавить своё наблюдение?</h2>
            <p>
              После изучения методики можно перейти к форме создания записи и
              оформить наблюдение по тем же правилам.
            </p>
          </div>

          <div className="knowledge-cta__actions">
            <Link href="/observations/new" className="btn btn--primary">
              Перейти к форме
            </Link>
            <Link href="/map" className="btn btn--secondary">
              Посмотреть карту
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}