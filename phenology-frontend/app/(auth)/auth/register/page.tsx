"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { registerWithEmail } from "@/lib/api/auth";
import { getMyProfile } from "@/lib/api/profile";

type FormState = {
  fullName: string;
  email: string;
  region: string;
  password: string;
  confirmPassword: string;
  agree: boolean;
  rememberMe: boolean;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const REGIONS = [
  "Якутск",
  "Намский улус",
  "Хангаласский улус",
  "Мегино-Кангаласский улус",
  "Алданский район",
  "Нерюнгринский район",
  "Ленский район",
  "Другой регион",
];

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    region: "",
    password: "",
    confirmPassword: "",
    agree: false,
    rememberMe: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const passwordStrength = useMemo(() => {
    const password = form.password;
    let score = 0;

    if (password.length >= 8) score += 1;
    if (/[A-ZА-ЯЁ]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-zА-Яа-яЁё0-9]/.test(password)) score += 1;

    if (password.length === 0) {
      return { label: "Не задан", value: 0 };
    }
    if (score <= 1) {
      return { label: "Слабый", value: 1 };
    }
    if (score <= 3) {
      return { label: "Средний", value: 2 };
    }
    return { label: "Надёжный", value: 3 };
  }, [form.password]);

  const handleChange = (
    field: keyof FormState,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));

    if (serverError) {
      setServerError("");
    }
  };

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Укажите имя и фамилию";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Укажите email";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = "Введите корректный email";
    }

    if (!form.region.trim()) {
      nextErrors.region = "Выберите регион";
    }

    if (!form.password) {
      nextErrors.password = "Введите пароль";
    } else if (form.password.length < 8) {
      nextErrors.password = "Пароль должен быть не короче 8 символов";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Подтвердите пароль";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Пароли не совпадают";
    }

    if (!form.agree) {
      nextErrors.agree = "Нужно согласиться с условиями";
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

      console.log("REGISTER START", {
        fullName: form.fullName,
        email: form.email,
        region: form.region,
      });

      await registerWithEmail(
        form.email.trim(),
        form.password,
        form.fullName.trim()
      );

      console.log("FIREBASE REGISTER OK");
      console.log("CURRENT USER", firebaseAuth.currentUser);
      console.log("TOKEN", await firebaseAuth.currentUser?.getIdToken());

      const profile = await getMyProfile();

      console.log("PROFILE RESPONSE", profile);

      router.push("/profile");
    } catch (error: unknown) {
      console.error("REGISTER ERROR", error);

      const message =
        error instanceof Error
          ? error.message
          : "Не удалось зарегистрироваться. Попробуйте снова.";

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
            <span className="eyebrow">Регистрация наблюдателя</span>
            <h1 className="auth-title">
              Присоединяйтесь к платформе фенологических наблюдений
            </h1>
            <p className="auth-description">
              Создайте аккаунт, чтобы отправлять наблюдения, загружать фото,
              отмечать точки на карте и участвовать в сборе качественных данных
              о сезонных изменениях природы.
            </p>

            <div className="auth-points">
              <article className="card auth-point">
                <div className="auth-point__icon">01</div>
                <div>
                  <h3>Полевые наблюдения</h3>
                  <p>
                    Фиксируйте цветение, появление листьев, первый снег и другие
                    природные явления.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">02</div>
                <div>
                  <h3>Фото и геолокация</h3>
                  <p>
                    Прикрепляйте изображения и координаты, чтобы записи были
                    полезны для карты и аналитики.
                  </p>
                </div>
              </article>

              <article className="card auth-point">
                <div className="auth-point__icon">03</div>
                <div>
                  <h3>Проверка и публикация</h3>
                  <p>
                    После модерации наблюдения попадают в каталог и общую
                    пространственную выборку.
                  </p>
                </div>
              </article>
            </div>
          </section>

          <section className="card auth-card">
            <div className="auth-card__header">
              <div>
                <span className="eyebrow">Создание аккаунта</span>
                <h2>Регистрация</h2>
              </div>
              <p>
                Уже есть аккаунт?{" "}
                <Link href="/auth/login" className="text-link">
                  Войти
                </Link>
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label htmlFor="fullName">Имя и фамилия</label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Например, Алексей Корнев"
                    value={form.fullName}
                    onChange={(e) =>
                      handleChange("fullName", e.target.value)
                    }
                    disabled={isLoading}
                    autoComplete="name"
                  />
                  {errors.fullName && (
                    <span className="form-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="form-field">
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

                <div className="form-field">
                  <label htmlFor="region">Регион / населённый пункт</label>
                  <select
                    id="region"
                    value={form.region}
                    onChange={(e) => handleChange("region", e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="">Выберите вариант</option>
                    {REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                  {errors.region && (
                    <span className="form-error">{errors.region}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="password">Пароль</label>
                  <input
                    id="password"
                    type="password"
                    placeholder="Не менее 8 символов"
                    value={form.password}
                    onChange={(e) =>
                      handleChange("password", e.target.value)
                    }
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  {errors.password && (
                    <span className="form-error">{errors.password}</span>
                  )}

                  <div className="password-meter">
                    <div className="password-meter__track">
                      <span
                        className={`password-meter__fill password-meter__fill--${passwordStrength.value}`}
                      />
                    </div>
                    <span className="password-meter__label">
                      Надёжность: {passwordStrength.label}
                    </span>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="confirmPassword">Подтверждение пароля</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Повторите пароль"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      handleChange("confirmPassword", e.target.value)
                    }
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  {errors.confirmPassword && (
                    <span className="form-error">
                      {errors.confirmPassword}
                    </span>
                  )}
                </div>

                <div className="form-field form-field--full">
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={form.rememberMe}
                      onChange={(e) =>
                        handleChange("rememberMe", e.target.checked)
                      }
                      disabled={isLoading}
                    />
                    <span>Оставаться в системе на этом устройстве</span>
                  </label>
                </div>

                <div className="form-field form-field--full">
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={form.agree}
                      onChange={(e) => handleChange("agree", e.target.checked)}
                      disabled={isLoading}
                    />
                    <span>
                      Я соглашаюсь с условиями использования платформы и
                      подтверждаю, что отправляемые данные могут использоваться
                      для исследовательских и образовательных целей.
                    </span>
                  </label>
                  {errors.agree && (
                    <span className="form-error">{errors.agree}</span>
                  )}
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
                  {isLoading ? "Создаём аккаунт..." : "Создать аккаунт"}
                </button>
                <p>
                  Форма создаёт пользователя в Firebase, затем получает профиль
                  из backend и переводит пользователя в личный кабинет.
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}