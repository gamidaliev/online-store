import React from "react";
import { useNavigate, Link } from "react-router-dom";

export default function RegisterPage({ onRegister }) {
  const nav = useNavigate();
  const [username, setUsername] = React.useState("");
  const [pass, setPass] = React.useState("");
  const [pass2, setPass2] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);

    if (username.trim().length < 3) {
      return setError("Имя пользователя минимум 3 символа");
    }
    if (pass.length < 6) {
      return setError("Минимум 6 символов в пароле");
    }
    if (pass !== pass2) {
      return setError("Пароли не совпадают");
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password: pass,
        }),
      });

      if (!res.ok) {
        let msg = "Ошибка регистрации";
        try {
          const data = await res.json();
          if (data && typeof data === "object") {
            const firstKey = Object.keys(data)[0];
            const firstVal = data[firstKey];
            if (Array.isArray(firstVal) && firstVal[0]) {
              msg = firstVal[0];
            } else if (data.detail) {
              msg = data.detail;
            }
          }
        } catch (_) {}
        throw new Error(msg);
      }

      // пользователь успешно создан в Django
      const user = await res.json(); // {id, username}

      // можем (необязательно) сохранить его локально
      onRegister?.(user);

      // отправляем на страницу логина, чтобы он вошёл по своему паролю
      nav("/login");
    } catch (e) {
      setError(e.message || "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container place-center">
        <form
          onSubmit={submit}
          className="card w-form card--p16 grid-col gap-12"
        >
          <h2 className="section__title m0">Регистрация</h2>
          <p className="muted m0">
            Создайте аккаунт, чтобы оформить заказ
          </p>

          <label className="form-field">
            <span className="muted text-14">Имя пользователя</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="btn btn--ghost input"
              placeholder="gamidtest"
              required
              minLength={3}
            />
          </label>

          <label className="form-field">
            <span className="muted text-14">Пароль</span>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="btn btn--ghost input"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </label>

          <label className="form-field">
            <span className="muted text-14">Повторите пароль</span>
            <input
              type="password"
              value={pass2}
              onChange={(e) => setPass2(e.target.value)}
              className="btn btn--ghost input"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </label>

          <div className="form-error">{error}</div>

          <button className="btn btn--primary" type="submit" disabled={loading}>
            {loading ? "Создаём…" : "Зарегистрироваться"}
          </button>

          <p className="muted m0 text-center text-14">
            Уже есть аккаунт?{" "}
            <Link to="/login" className="link">
              Войти
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
