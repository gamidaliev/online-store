import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import Reviews from "../components/Reviews.jsx";

export default function ProductPage({ onAdd, user }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`http://127.0.0.1:8000/api/products/${id}/`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setItem(data);
      })
      .catch((e) => {
        console.error(e);
        setError(e.message || "Ошибка");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const toggleFavorite = (nextValue) => {
    if (!item) return;
    setItem((prev) => ({ ...prev, favorite: nextValue }));
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container"><p>Загрузка…</p></div>
      </section>
    );
  }
  if (error) {
    return (
      <section className="section">
        <div className="container">
          <p>Не удалось открыть товар: {error}</p>
          <button className="btn btn--ghost" onClick={() => navigate(-1)}>Назад</button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="section">
        <div className="container grid-col gap-16">
          <button className="btn btn--ghost" onClick={() => navigate(-1)}>← Назад</button>

          <div className="card card--p16 grid-col gap-12">
            <div className="product__media" aria-hidden="true" />
            <h2 className="section__title m0">{item.title}</h2>
            <div className="product__price">{item.price.toLocaleString("ru-RU")} ₽</div>
            <div className="muted">
              Небольшое описание товара.
            </div>

            <div className="product__actions">
              <button className="btn btn--primary" onClick={() => onAdd && onAdd(item)}>
                В корзину
              </button>
              <button
                className={`btn btn--ghost ${item.favorite ? "is-favorite" : ""}`}
                onClick={() => toggleFavorite(!item.favorite)}
                aria-pressed={item.favorite}
              >
                {item.favorite ? "★ Избранное" : "☆ В избранное"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Отзывы */}
      <Reviews productId={id} user={user} />
    </>
  );
}
