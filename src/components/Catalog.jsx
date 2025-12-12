import { useEffect, useState } from "react";
import ProductCard from "./ProductCard.jsx";
import { API_URL } from "../api";

export default function Catalog({ onAdd }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("none");
  const [favOnly, setFavOnly] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/products/`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.results || data.items || [];
        setItems(list || []);
      })
      .catch((err) => setError(err.message || "Ошибка загрузки"))
      .finally(() => setLoading(false));
  }, []);

  const toggleFavorite = async (id, nextValue) => {
    try {
      const r = await fetch(`${API_URL}/api/products/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: nextValue }),
      });

      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }

      const updated = await r.json();

      setItems((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
    } catch (e) {
      console.error(e);
      setError(e.message || "Ошибка обновления избранного");
    }
  };

  if (loading) {
    return (
      <section className="section" id="catalog">
        <div className="container">
          <p>Загрузка…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section" id="catalog">
        <div className="container">
          <p>Не удалось загрузить товары: {error}</p>
        </div>
      </section>
    );
  }

  let visible = items.filter((p) => {
    if (favOnly && !p.favorite) return false;
    if (!q.trim()) return true;
    const s = q.trim().toLowerCase();
    return p.title.toLowerCase().includes(s);
  });

  if (sort === "price-asc") visible = [...visible].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") visible = [...visible].sort((a, b) => b.price - a.price);
  if (sort === "title") visible = [...visible].sort((a, b) => a.title.localeCompare(b.title, "ru"));

  return (
    <section className="section" id="catalog" aria-labelledby="picks-title">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title" id="picks-title">
            Подборка товаров
          </h2>
          <div className="flex gap-8 items-center">
            <input
              placeholder="Поиск…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="btn btn--ghost input-sm"
              aria-label="Поиск по названию"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="btn btn--ghost input-sm"
              aria-label="Сортировка"
            >
              <option value="none">Без сортировки</option>
              <option value="price-asc">Цена: по возрастанию</option>
              <option value="price-desc">Цена: по убыванию</option>
              <option value="title">По названию</option>
            </select>
            <label className="nav__link p0">
              <input
                type="checkbox"
                checked={favOnly}
                onChange={(e) => setFavOnly(e.target.checked)}
                aria-label="Показать только избранное"
              />{" "}
              Только избранное
            </label>
          </div>
        </div>

        <div className="grid products">
          {visible.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              price={`${p.price.toLocaleString("ru-RU")} ₽`}
              favorite={p.favorite}
              onAdd={() => onAdd && onAdd(p)}
              onToggleFavorite={() => toggleFavorite(p.id, !p.favorite)}
            />
          ))}
          {!visible.length && (
            <p className="col-all muted">
              Ничего не найдено.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
