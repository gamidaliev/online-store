export default function CartPage({ cart, onInc, onDec, onRemove }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (!cart.length) {
    return (
      <section className="section">
        <div className="container">
          <h2 className="section__title">Корзина</h2>
          <p className="muted">В корзине пусто.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h2 className="section__title">Корзина</h2>

        <ul className="list-unstyled grid-col gap-12">
          {cart.map((i) => (
            <li key={i.id} className="card card--p12 grid-col gap-8">
              <div className="flex justify-between items-center">
                <div>
                  <div className="product__title">{i.title}</div>
                  <div className="product__price">
                    {i.price.toLocaleString("ru-RU")} ₽
                  </div>
                </div>
                <div className="flex gap-8 items-center">
                  <button className="btn btn--ghost" onClick={() => onDec(i.id)} aria-label="Уменьшить">−</button>
                  <span aria-live="polite">{i.qty}</span>
                  <button className="btn btn--ghost" onClick={() => onInc(i.id)} aria-label="Увеличить">+</button>
                  <button className="btn btn--ghost" onClick={() => onRemove(i.id)}>Удалить</button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-16 flex justify-between items-center">
          <b>Итого: {total.toLocaleString("ru-RU")} ₽</b>
          <button className="btn btn--primary" type="button">Оформить заказ</button>
        </div>
      </div>
    </section>
  );
}
