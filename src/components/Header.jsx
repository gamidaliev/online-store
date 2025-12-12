import { Link } from "react-router-dom";

export default function Header({ cartCount = 0, user, onLogout }) {
  return (
    <header className="header">
      <div className="container header__row">
        <Link className="logo" to="/">Gamid<span>Store</span></Link>
        <nav className="nav" aria-label="Основная навигация">
          <Link className="nav__link" to="/">Каталог</Link>

          {!user ? (
            <Link className="nav__link" to="/login">Профиль</Link>
          ) : (
            <>
              <span className="nav__link" title={user.email}>
                {user.name || user.email}
              </span>
              <button className="btn btn--ghost" onClick={onLogout}>Выйти</button>
            </>
          )}

          <Link className="nav__link nav__cart" to="/cart" aria-label="Корзина">
            Корзина <span className="cart-badge">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
