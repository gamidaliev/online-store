import { Link } from "react-router-dom";

export default function ProductCard({ id, title, price, favorite = false, onAdd, onToggleFavorite }) {
  return (
    <article className="card product" tabIndex="0">
      <div className="product__media" aria-hidden="true"></div>
      <h3 className="product__title">
        <Link to={`/product/${id}`}>{title}</Link>
      </h3>
      <div className="product__price">{price}</div>

      <div className="product__actions">
        <button className="btn btn--ghost" type="button" onClick={onAdd}>
          В корзину
        </button>
        <button
          className={`btn btn--ghost ${favorite ? "is-favorite" : ""}`}
          type="button"
          aria-pressed={favorite}
          onClick={onToggleFavorite}
          title={favorite ? "Убрать из избранного" : "В избранное"}
        >
          {favorite ? "★ Избранное" : "☆ В избранное"}
        </button>
      </div>
    </article>
  );
}
