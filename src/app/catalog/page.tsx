"use client";

import { useMemo, useState } from "react";
import AccountLink from "@/components/account-link";

const products = [
  {
    name: "Медовик",
    detail: "Нежные медовые коржи и сметанный крем. Состав, размер и оформление согласуем перед заказом.",
    category: "Торты",
    tag: "Классика",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"
  },
  {
    name: "Ягодный тарт",
    detail: "Песочная основа и ягодное оформление. Доступность сезонных ягод уточняется.",
    category: "Десерты",
    tag: "Сезонное",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1000&q=85"
  },
  {
    name: "Шоколадный торт",
    detail: "Насыщенный шоколадный вкус. Начинку, вес и декор можно обсудить индивидуально.",
    category: "Торты",
    tag: "Для праздника",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85"
  }
];

const filters = ["Все", "Торты", "Десерты"];

export default function CatalogPage() {
  const [activeFilter, setActiveFilter] = useState("Все");
  const visibleProducts = useMemo(
    () => activeFilter === "Все" ? products : products.filter((product) => product.category === activeFilter),
    [activeFilter]
  );

  return (
    <main className="site-shell catalog-page">
      <div className="topline">Авторские десерты ручной работы · Новосибирск</div>
      <header className="container header">
        <div className="header-brand-group"><a className="brand" href="/" aria-label="сахарОК — на главную">сахар<span>ОК</span></a><AccountLink /></div>
        <nav className="nav" aria-label="Основная навигация">
          <a href="/catalog" aria-current="page">Каталог</a>
          <a href="/#custom">На заказ</a>
          <a href="/#about">О нас</a>
          <a href="/#contacts">Контакты</a>
        </nav>
        <div className="header-actions">
          <a href="/#contacts">Связаться</a>
          <a className="mobile-menu" aria-label="На главную" href="/">⌂</a>
        </div>
      </header>

      <section className="container catalog-intro">
        <div className="eyebrow">Небольшая кондитерская · Новосибирск</div>
        <h1 className="display">Каталог <em>сладостей.</em></h1>
        <p className="catalog-lead">
          Здесь собраны примеры десертов и направлений нашей работы. Наполнение,
          доступность, состав и стоимость каждого изделия подтверждаем перед заказом.
        </p>
      </section>

      <section className="container catalog-content" aria-label="Каталог десертов">
        <div className="catalog-toolbar">
          <div className="catalog-filters" aria-label="Фильтр по категориям">
            {filters.map((filter) => (
              <button
                className={`catalog-filter${activeFilter === filter ? " active" : ""}`}
                type="button"
                key={filter}
                onClick={() => setActiveFilter(filter)}
                aria-pressed={activeFilter === filter}
              >
                {filter}
              </button>
            ))}
          </div>
          <span className="catalog-count">{visibleProducts.length} {visibleProducts.length === 1 ? "позиция" : "позиции"}</span>
        </div>

        <div className="catalog-grid">
          {visibleProducts.map((product) => (
            <article className="catalog-card" key={product.name}>
              <div className="catalog-card-image">
                <img src={product.image} alt={product.name} />
                <span className="catalog-card-label">{product.tag}</span>
              </div>
              <div className="catalog-card-info">
                <div className="catalog-card-title">
                  <h2>{product.name}</h2>
                  <span>Цена по запросу</span>
                </div>
                <p>{product.detail}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="catalog-note">
          Обратите внимание: фотографии и позиции сейчас демонстрационные. Это не подтверждение
          наличия готового изделия. Срок изготовления, состав, стоимость и время получения
          согласуем индивидуально после обращения.
        </div>

        <div className="catalog-bottom">
          <div>
            <div className="eyebrow">Не нашли то, что искали?</div>
            <h2>Создадим десерт по вашей идее.</h2>
          </div>
          <a className="button button-dark" href="/#custom">Индивидуальный заказ</a>
        </div>
      </section>

      <footer className="footer" id="contacts">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="brand" href="/">сахар<span>ОК</span></a>
              <p>Авторская кондитерская. Создаём маленькие поводы для большого счастья в Новосибирске.</p>
            </div>
            <div className="footer-col">
              <h4>Навигация</h4>
              <a href="/">Главная</a>
              <a href="/#custom">Индивидуальный заказ</a>
              <a href="/#about">О кондитерской</a>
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
