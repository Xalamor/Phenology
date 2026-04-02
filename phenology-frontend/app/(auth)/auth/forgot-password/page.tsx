"use client";

import Link from "next/link";
import { useState } from "react";

type ForgotPasswordForm = {
  email: string;
};

type ForgotPasswordErrors = {
  email?: string;
};

export default function ForgotPasswordPage() {
  const [form, setForm] = useState<ForgotPasswordForm>({
    email: "",
  });

  const [errors, setErrors] = useState<ForgotPasswordErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = () => {
    const nextErrors: ForgotPasswordErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Укажите email";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = "Введите корректный email";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) return;

    setIsSubmitted(true);

    // Здесь позже будет запрос на backend:
    // await requestPasswordReset(form.email)
    console.log("FORGOT_PASSWORD_PAYLOAD", form);
  };

  return (
    <main className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <section className="auth-aside">
            <span className="eyebrow">Восстановление доступа</span>
            <h1 className="auth-title">
              Сбросьте пароль и вернитесь к своим наблюдениям
            </h1>
            <p className="auth-description">
              Укажите email, который использовался при регистрации. Система
              сможет отправить инструкцию по восстановлению доступа и вернуть
              пользователя в рабочий контур платформы.
            </p>

            <div className="auth-points">
              <article className="card auth-point">
                <div className="auth-point__icon">01</div>
                <div>
                  <h3>Введите email</h3>
                  <p>
                    Используйте адрес, привязанный к вашему аккаунту
                    наблюдателя.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">02</div>
                <div>
                  <h3>Получите инструкцию</h3>
                  <p>
                    После подключения backend сюда будет приходить письмо со
                    ссылкой на смену пароля.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">03</div>
                <div>
                  <h3>Войдите заново</h3>
                  <p>
                    После смены пароля пользователь возвращается в систему и
                    продолжает работу с наблюдениями.
                  </p>
                </div>
              </article>
            </div>
          </section>

          <section className="card auth-card">
            <div className="auth-card__header">
              <div>
                <span className="eyebrow">Сброс пароля</span>
                <h2>Восстановление доступа</h2>
              </div>
              <p>
                Вспомнили пароль?{" "}
                <Link href="/auth/login" className="text-link">
                  Вернуться ко входу
                </Link>
              </p>
            </div>

            {isSubmitted ? (
              <div className="auth-success">
                <div className="auth-success__icon">✓</div>
                <h3>Запрос подготовлен</h3>
                <p>
                  На frontend сценарий готов. После интеграции backend здесь
                  будет отправка письма с инструкцией по восстановлению пароля
                  на указанный email.
                </p>

                <div className="auth-success__actions">
                  <Link href="/auth/login" className="btn btn--primary">
                    Перейти ко входу
                  </Link>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Отправить ещё раз
                  </button>
                </div>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="form-field form-field--full">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ email: e.target.value });
                        setErrors({});
                      }}
                    />
                    {errors.email && (
                      <span className="form-error">{errors.email}</span>
                    )}
                  </div>
                </div>

                <div className="forgot-password-note">
                  Укажите адрес электронной почты, на который зарегистрирован
                  аккаунт. После подключения серверной логики сюда будет
                  отправляться ссылка для смены пароля.
                </div>

                <div className="auth-form__footer">
                  <button type="submit" className="btn btn--primary">
                    Отправить инструкцию
                  </button>
                  <p>
                    Этот экран уже готов для интеграции с backend API
                    восстановления доступа.
                  </p>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}