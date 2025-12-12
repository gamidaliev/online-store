import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { login as apiLogin } from "../api";


export default function LoginPage({ onLogin }) {
  const nav = useNavigate();
  const [email, setEmail] = React.useState("");
  const [pass, setPass] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

const submit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) return setError("Введите логин");
    if (pass.length < 6) return setError("Минимум 6 символов в пароле");

    setLoading(true);
    try {
      const { me, tokens } = await apiLogin(email, pass);

      const user = {
        id: me.id,
        username: me.username,
        email: me.email,
        name: me.first_name || me.username || me.email,
      };

      try {
        localStorage.setItem("token", tokens.access);
        localStorage.setItem("refresh", tokens.refresh);
        localStorage.setItem("user", JSON.stringify(user));
      } catch {
      }

      onLogin?.(user);
      nav("/");
    } catch (err) {
      setError(err.message || "Не удалось войти");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container place-center">
        <form onSubmit={submit} className="card w-form card--p16 grid-col gap-12">
          <h2 className="section__title m0">Вход</h2>
          <p className="muted m0">Авторизуйтесь, чтобы оформить заказ</p>

          <label className="form-field">
            <span className="muted text-14">E-mail</span>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="btn btn--ghost input"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span className="muted text-14">Пароль</span>
            <div className="flex gap-8">
              <input
                type={showPass ? "text" : "password"}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="btn btn--ghost input"
                placeholder="••••••••"
                required
                minLength={6}
              />
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowPass((s) => !s)}
                aria-pressed={showPass}
              >
                {showPass ? "Скрыть" : "Показать"}
              </button>
            </div>
          </label>

          <div className="form-error">{error}</div>

          <button className="btn btn--primary" type="submit" disabled={loading}>
            {loading ? "Вход…" : "Войти"}
          </button>

          <p className="muted m0 text-center text-14">
            Нет аккаунта? <Link to="/register" className="link">Зарегистрироваться</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
