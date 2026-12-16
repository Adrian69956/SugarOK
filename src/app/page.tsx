import AccountLink from "@/components/account-link";

export default function Home() {
  return (
    <main className="site-shell">
      <div className="topline">Домашняя кондитерская · Новосибирск · Сделано с любовью</div>
      <header className="container header">
        <div className="header-brand-group"><a className="brand" href="/">сахар<span>ОК</span></a><AccountLink /></div>
        <nav className="nav" aria-label="Основная навигация"><a href="/catalog">Каталог</a><a href="/custom-order">Индивидуальный заказ</a></nav>
        <div className="header-actions"><a className="bag-link" href="/checkout">Корзина</a></div>
      </header>

      <section className="container hero">
        <div className="hero-copy">
          <div className="eyebrow">Тёплые десерты для важных моментов</div>
          <h1 className="display">С любовью<br />и <em>сахарОК.</em></h1>
          <p className="hero-description">Домашние торты и десерты ручной работы в Новосибирске. Готовим небольшими партиями и создаём индивидуальные сладости под ваш повод.</p>
          <div className="hero-buttons">
            <a className="button button-dark" href="/catalog">Открыть каталог</a>
            <a className="button button-outline" href="/custom-order">Заказать свой торт</a>
          </div>
          <a className="home-contact-link" href="https://t.me/sugarok_orders_bot?start=contact" target="_blank" rel="noreferrer">Связаться с кондитером →</a>
        </div>
        <div className="hero-visual">
          <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1500&q=90" alt="Авторский праздничный торт с нежным кремовым декором" />
          <div className="hero-note">Повод всегда найдётся.</div>
        </div>
      </section>

      <section className="container home-quick-links" aria-label="Быстрые действия">
        <a href="/catalog"><span>01</span><strong>Каталог десертов</strong><small>Выбрать готовое изделие</small></a>
        <a href="/custom-order"><span>02</span><strong>Индивидуальный заказ</strong><small>Создать торт по вашей идее</small></a>
        <a href="/account"><span>03</span><strong>Мои заказы</strong><small>Статусы и история покупок</small></a>
        <a href="https://t.me/sugarok_orders_bot?start=contact" target="_blank" rel="noreferrer"><span>04</span><strong>Связаться с кондитером</strong><small>Задать вопрос лично</small></a>
      </section>

      <footer className="footer" id="contacts">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand"><a className="brand" href="/">сахар<span>ОК</span></a><p>Домашняя кондитерская в Новосибирске. Маленькие поводы для большого счастья.</p></div>
            <div className="footer-col"><h4>Покупателям</h4><a href="/catalog">Каталог</a><a href="/custom-order">Индивидуальный заказ</a><a href="/account">Личный кабинет</a></div>
            <div className="footer-col"><h4>Мы на связи</h4><a href="https://t.me/sugarok_orders_bot?start=contact" target="_blank" rel="noreferrer">Связаться с кондитером</a><p>Новосибирск · доставка по городу</p></div>
          </div>
          <div className="footer-bottom"><span>© 2026 сахарОК. Все права защищены.</span><span>Сделано с любовью к сладкому</span></div>
        </div>
      </footer>
    </main>
  );
}
