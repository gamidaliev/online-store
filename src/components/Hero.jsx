export default function Hero() {
  const scrollToCatalog = () => {
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero" aria-label="Промо">
      <div className="container">
        <div className="hero__panel">
          <h1 className="hero__title">Гаджеты, которые радуют</h1>
          <p className="hero__text">Подборка бестселлеров недели</p>
          <button className="btn btn--primary" type="button" onClick={scrollToCatalog}>
            Смотреть каталог
          </button>
        </div>
      </div>
    </section>
  );
}
