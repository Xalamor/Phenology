"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { loginWithEmail } from "@/lib/api/auth";
import { getMyProfile } from "@/lib/api/profile";

type LoginFormState = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type LoginFormErrors = Partial<Record<"email" | "password", string>>;

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginFormState>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (
    field: keyof LoginFormState,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === "email" || field === "password") {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }

    if (serverError) {
      setServerError("");
    }
  };

  const validate = () => {
    const nextErrors: LoginFormErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Укажите email";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = "Введите корректный email";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Введите пароль";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (!validate()) return;

  try {
    setIsLoading(true);
    setServerError("");

    await setPersistence(
      firebaseAuth,
      form.rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    console.log("SUBMIT START");

    await loginWithEmail(form.email.trim(), form.password);

    console.log("FIREBASE LOGIN OK");

    const profile = await getMyProfile();

    console.log("PROFILE RESPONSE", profile);

    router.push(profile.role === "admin" ? "/admin/dashboard" : "/profile");
  } catch (error: unknown) {
    console.error("LOGIN ERROR", error);

    const message =
      error instanceof Error
        ? error.message
        : "Не удалось выполнить вход. Попробуйте снова.";

    setServerError(message);
  } finally {
    setIsLoading(false);
  }
};



  return (
    <main className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <section className="auth-aside">
            <span className="eyebrow">Вход в систему</span>
            <h1 className="auth-title">
              Возвращайтесь к своим наблюдениям и работе с данными
            </h1>
            <p className="auth-description">
              После входа пользователь получает доступ к личному кабинету,
              созданию новых наблюдений, истории отправленных записей и карте
              подтверждённых природных явлений.
            </p>

            <div className="auth-points">
              <article className="card auth-point">
                <div className="auth-point__icon">01</div>
                <div>
                  <h3>Личный кабинет</h3>
                  <p>
                    Просматривайте свои наблюдения, статусы модерации и историю
                    активности в системе.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">02</div>
                <div>
                  <h3>Новые записи</h3>
                  <p>
                    Создавайте наблюдения, загружайте фотографии и отмечайте
                    местоположение на карте.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">03</div>
                <div>
                  <h3>Проверка и публикация</h3>
                  <p>
                    Отслеживайте, какие записи уже прошли модерацию и попали в
                    общую выборку для анализа.
                  </p>
                </div>
              </article>
            </div>
          </section>

          <section className="card auth-card">
            <div className="auth-card__header">
              <div>
                <span className="eyebrow">Авторизация</span>
                <h2>Вход</h2>
              </div>
              <p>
                Нет аккаунта?{" "}
                <Link href="/auth/register" className="text-link">
                  Зарегистрироваться
                </Link>
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    disabled={isLoading}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <span className="form-error">{errors.email}</span>
                  )}
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="password">Пароль</label>
                  <div className="password-input-wrap">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Введите пароль"
                      value={form.password}
                      onChange={(e) =>
                        handleChange("password", e.target.value)
                      }
                      disabled={isLoading}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Скрыть пароль" : "Показать пароль"
                      }
                      disabled={isLoading}
                    >
                      {showPassword ? "Скрыть" : "Показать"}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="form-error">{errors.password}</span>
                  )}
                </div>

                <div className="form-field form-field--full">
                  <div className="auth-row">
                    <label className="checkbox-field checkbox-field--compact">
                      <input
                        type="checkbox"
                        checked={form.rememberMe}
                        onChange={(e) =>
                          handleChange("rememberMe", e.target.checked)
                        }
                        disabled={isLoading}
                      />
                      <span>Запомнить меня</span>
                    </label>

                    <Link href="/auth/forgot-password" className="text-link">
                      Забыли пароль?
                    </Link>
                  </div>
                </div>

                {serverError && (
                  <div className="form-field form-field--full">
                    <span className="form-error">{serverError}</span>
                  </div>
                )}
              </div>

              <div className="auth-form__footer">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isLoading}
                >
                  {isLoading ? "Входим..." : "Войти"}
                </button>
                <p>
                  Форма выполняет вход через Firebase, затем получает профиль из
                  backend и делает редирект по роли пользователя.
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}