import React from "react";

const API = (import.meta?.env?.VITE_API_URL) || "http://127.0.0.1:8000";

// загрузка отзывов из Django
async function fetchReviews(productId) {
  const res = await fetch(`${API}/api/reviews/?product_id=${productId}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data.results)
    ? data.results
    : [];
  return list.slice().sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}

// достаём access-токен из localStorage
function getToken() {
  try {
    return localStorage.getItem("token") || "";
  } catch {
    return "";
  }
}

function Stars({ value = 0, ariaLabel }) {
  const full = Math.round(value);
  return (
    <span
      className="stars"
      aria-label={ariaLabel}
      title={`${value.toFixed(1)} / 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} aria-hidden="true" className="star">
          {i <= full ? "★" : "☆"}
        </span>
      ))}
    </span>
  );
}

export default function Reviews({ productId, user }) {
  const [items, setItems] = React.useState([]);
  const [rating, setRating] = React.useState(5);
  const [text, setText] = React.useState("");
  const [hover, setHover] = React.useState(0);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  // первичная загрузка с бэка
  React.useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await fetchReviews(productId);
        if (!cancelled) {
          setItems(data);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setError("Не удалось загрузить отзывы");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const avg = items.length
    ? items.reduce((s, r) => s + (r.rating || 0), 0) / items.length
    : 0;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError("Нужно войти, чтобы оставить отзыв");
      return;
    }

    if (!rating || rating < 1 || rating > 5) {
      setError("Укажите оценку от 1 до 5");
      return;
    }

    if (text.trim().length < 10) {
      setError("Минимум 10 символов в отзыве");
      return;
    }

    const token = getToken();
    if (!token) {
      setError("Токен авторизации не найден, войдите заново");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/reviews/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: productId,
          text: text.trim(),
          rating,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const created = await res.json();
      // Django возвращает один созданный отзыв
      setItems((prev) => [created, ...prev]);
      setText("");
    } catch (err) {
      console.error(err);
      setError("Не удалось отправить отзыв");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" aria-labelledby="reviews-title">
      <div className="container grid-col gap-16">
        <h3 className="section__title mb-0" id="reviews-title">
          Отзывы ({items.length}){" "}
          <span className="muted fw-400 ml-8">
            <Stars
              value={avg || 0}
              ariaLabel={`Средняя оценка ${avg.toFixed(1)} из 5`}
            />{" "}
            {items.length ? `· ${avg.toFixed(1)}/5` : ""}
          </span>
        </h3>

        {/* Форма */}
        <form onSubmit={submit} className="card card--p12 grid-col gap-10">
          <div className="grid-col gap-8">
            {user && (
              <div className="nav__link fit-content" title={user.email}>
                От имени: {user.username || user.name || user.email}
              </div>
            )}
            {!user && (
              <p className="muted text-14">
                Чтобы оставить отзыв, войдите или зарегистрируйтесь.
              </p>
            )}

            {/* Оценка */}
            <div>
              <span className="muted text-14 mr-8">Оценка:</span>
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`${i} из 5`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setRating(i)}
                  className="btn btn--ghost input-sm px-10"
                >
                  {(hover || rating) >= i ? "★" : "☆"}
                </button>
              ))}
            </div>

            {/* Текст */}
            <label className="form-field">
              <span className="muted text-14">Ваш отзыв</span>
              <textarea
                className="btn btn--ghost textarea"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Что понравилось? Что можно улучшить?"
              />
            </label>
          </div>

          <div className="form-error">{error}</div>
          <button
            className="btn btn--primary"
            type="submit"
            disabled={loading || !user}
          >
            {loading ? "Отправляем…" : "Оставить отзыв"}
          </button>
        </form>

        {/* Список отзывов */}
        <div className="grid grid-1 gap-12">
          {items.map((r) => (
            <article key={r.id} className="card card--p12 grid-col gap-6">
              <div className="flex justify-between items-center gap-8">
                <b className="product__title m0">
                  {r.author?.username || "Пользователь"}
                </b>
                <Stars
                  value={r.rating}
                  ariaLabel={`Оценка ${r.rating} из 5`}
                />
              </div>
              <div className="muted text-12">
                {r.created_at
                  ? new Date(r.created_at).toLocaleString("ru-RU")
                  : ""}
              </div>
              <div>{r.text}</div>
            </article>
          ))}
          {!items.length && (
            <p className="muted">Пока нет отзывов — станьте первым!</p>
          )}
        </div>
      </div>
    </section>
  );
}
