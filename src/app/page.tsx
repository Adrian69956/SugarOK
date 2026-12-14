const products = [
  {
    name: "Медовик",
    detail: "Нежные медовые коржи · сметанный крем",
    price: "Стоимость уточняется",
    tag: "Любимый вкус",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"
  },
  {
    name: "Ягодный тарт",
    detail: "Песочная основа · сезонные ягоды",
    price: "Стоимость уточняется",
    tag: "Сезонное",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1000&q=85"
  },
  {
    name: "Шоколадный торт",
    detail: "Насыщенный шоколад · бархатный крем",
    price: "Стоимость уточняется",
    tag: "Для особого случая",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85"
  }
];

export default function Home() {
  return (
    <main className="site-shell">
      <div className="topline">Авторские десерты ручной работы · Новосибирск</div>

      <header className="container header">
        <a className="brand" href="#" aria-label="сахарОК — на главную">сахар<span>ОК</span></a>
        <nav className="nav" aria-label="Основная навигация">
          <a href="#catalog">Каталог</a>
          <a href="#custom">На заказ</a>
          <a href="#about">О нас</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <div className="header-actions">
          <a href="#contacts">Войти</a>
          <a className="bag-link" href="#catalog" aria-label="Корзина">Корзина <span className="bag-count">0</span></a>
          <button className="mobile-menu" aria-label="Открыть меню" onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}>☰</button>
        </div>
      </header>

      <section className="container hero">
        <div className="hero-copy">
          <div className="eyebrow">Маленькая кондитерская · Большая любовь</div>
          <h1 className="display">Сладкое<br />искусство<br /><em>быть собой.</em></h1>
          <p className="hero-description">Создаём десерты, в которых есть настроение, характер и немного волшебства. Вручную, с любовью и вниманием к каждой детали.</p>
          <div className="hero-buttons">
            <a className="button button-dark" href="#catalog">Выбрать десерт</a>
            <a className="button button-outline" href="#custom">Заказать торт</a>
          </div>
        </div>
        <div className="hero-visual">
          <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1500&q=90" alt="Авторский праздничный торт с нежным кремовым декором" />
          <div className="hero-index">Handmade with love · Novosibirsk</div>
          <div className="hero-note">Повод всегда найдётся.</div>
        </div>
      </section>

      <div className="intro-strip">«Самые тёплые моменты начинаются с маленьких радостей»</div>

      <section className="container section" id="catalog">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Выбрали для вас</div>
            <h2 className="display">Сладкие фавориты</h2>
          </div>
          <a className="text-link" href="#custom">Весь каталог скоро</a>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.name}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <span className="product-tag">{product.tag}</span>
              </div>
              <div className="product-meta">
                <h3>{product.name}</h3>
                <span>{product.price}</span>
              </div>
              <p className="product-caption">{product.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="custom" id="custom">
        <div className="custom-image">
          <img src="https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=1300&q=85" alt="Нежный авторский торт для особенного события" />
        </div>
        <div className="custom-copy">
          <div className="eyebrow">Для вашего особенного дня</div>
          <h2 className="display">Торт, который<br /><em>расскажет вашу</em><br />историю.</h2>
          <p>Мечтаете о торте, которого ещё никто не видел? Обсудим идею, подберём вкус и создадим десерт, который станет частью вашего праздника.</p>
          <a className="button button-dark" href="#contacts">Обсудить мой торт</a>
        </div>
      </section>

      <section className="container section" id="about">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Наш подход</div>
            <h2 className="display">Красота — в деталях</h2>
          </div>
        </div>
        <div className="values">
          <div className="value">
            <div className="value-number">01</div>
            <h3>Всё вручную</h3>
            <p>Каждый десерт создаётся небольшими партиями, с вниманием к форме, текстуре и вкусу.</p>
          </div>
          <div className="value">
            <div className="value-number">02</div>
            <h3>Честный состав</h3>
            <p>Продумываем сочетания ингредиентов и не перегружаем десерты лишними деталями.</p>
          </div>
          <div className="value">
            <div className="value-number">03</div>
            <h3>С вашим характером</h3>
            <p>Подбираем оформление и настроение торта под событие, человека и вашу идею.</p>
          </div>
        </div>
      </section>

      <section className="quote">
        <div className="eyebrow">сахарОК · Новосибирск</div>
        <p>«Мы верим, что десерт — это не просто вкус. Это чувство, которое хочется сохранить».</p>
      </section>

      <footer className="footer" id="contacts">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="brand" href="#">сахар<span>ОК</span></a>
              <p>Авторская кондитерская. Создаём маленькие поводы для большого счастья в Новосибирске.</p>
            </div>
            <div className="footer-col">
              <h4>Навигация</h4>
              <a href="#catalog">Каталог</a>
              <a href="#custom">Индивидуальный заказ</a>
              <a href="#about">О кондитерской</a>
            </div>
            <div className="footer-col">
              <h4>Связаться</h4>
              <p>Новосибирск</p>
              <p>Доставка по городу</p>
              <p>Время и стоимость получения согласуем при заказе</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 сахарОК. Все права защищены.</span>
            <span>Сделано с любовью к сладкому</span>
          </div>
        </div>
      </footer>
    </main>
  );
}