"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import AccountLink from "@/components/account-link";
import { addCartLine } from "@/lib/cart";

type Product = { id:string; name:string; description:string; category:string; base_price:number; image_url:string|null; lead_time_days:number; is_custom_order:boolean; };
type Addon = { id:string; product_id:string; name:string; description:string|null; price:number };


const filters = ["Все", "Торты", "Десерты"];

export default function CatalogPage() {
  const [activeFilter, setActiveFilter] = useState("Все");
  const [products, setProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<Record<string,string[]>>({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    const db = getSupabaseBrowserClient();
    Promise.all([db.from("products").select("id,name,description,category,base_price,image_url,lead_time_days,is_custom_order").eq("is_active", true).order("sort_order"),db.from("product_addons").select("id,product_id,name,description,price").eq("is_active", true).order("sort_order")]).then(([p,a]) => { if (alive) { setProducts((p.data || []) as Product[]); setAddons((a.data || []) as Addon[]); setLoaded(true); } });
    return () => { alive = false; };
  }, []);
  const visibleProducts = useMemo(
    () => activeFilter === "Все" ? products : products.filter((product) => product.category === activeFilter),
    [activeFilter, products]
  );

  return (
    <main className="site-shell catalog-page">
      <div className="topline">Авторские десерты ручной работы · Новосибирск</div>
      <header className="container header">
        <div className="header-brand-group"><a className="brand" href="/" aria-label="сахарОК — на главную">сахар<span>ОК</span></a><AccountLink /></div>
        <nav className="nav" aria-label="Основная навигация">
          <a href="/catalog" aria-current="page">Каталог</a>
          <a href="/custom-order">На заказ</a>
          <a href="/#about">О нас</a>
          <a href="/#contacts">Контакты</a>
        </nav>
        <div className="header-actions">
          <a href="/checkout">Корзина / оформить</a><a href="/#contacts">Связаться</a>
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
            {[...new Set([...filters, ...products.map((p) => p.category)])].map((filter) => (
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
          <span className="catalog-count">{loaded ? `${visibleProducts.length} позиций` : "Загружаем каталог…"}</span>
        </div>

        <div className="catalog-grid">
          {visibleProducts.map((product) => (
            <article className="catalog-card" key={product.id}>
              <div className="catalog-card-image">
                {product.image_url ? <img src={product.image_url} alt={product.name} /> : <div className="catalog-image-placeholder">сахарОК</div>}
                <span className="catalog-card-label">{product.is_custom_order ? "На заказ" : product.category}</span>
              </div>
              <div className="catalog-card-info">
                <div className="catalog-card-title">
                  <h2>{product.name}</h2>
                  <span>{Number(product.base_price) > 0 ? `от ${new Intl.NumberFormat("ru-RU").format(Number(product.base_price))} ₽` : "Цена по запросу"}</span>
                </div>
                <p>{product.description || `Минимальный срок изготовления — ${product.lead_time_days} дн. Стоимость и время получения согласуем.`}</p>
                {addons.filter(a => a.product_id === product.id).length > 0 && <div className="catalog-addon-list">{addons.filter(a => a.product_id === product.id).map(a => <label key={a.id}><input type="checkbox" checked={(selectedAddons[product.id] || []).includes(a.id)} onChange={e => setSelectedAddons(prev => ({...prev,[product.id]:e.target.checked ? [...(prev[product.id] || []),a.id] : (prev[product.id] || []).filter(id => id !== a.id)}))}/><span>{a.name} <b>+{new Intl.NumberFormat("ru-RU").format(Number(a.price))} ₽</b></span></label>)}</div>}
                <button className="button button-outline catalog-add" type="button" onClick={() => { addCartLine({ product_id: product.id, name: product.name, base_price: Number(product.base_price), quantity: 1, image_url: product.image_url, addon_ids: selectedAddons[product.id] || [], addons: addons.filter(a => (selectedAddons[product.id] || []).includes(a.id)).map(a => ({id:a.id,name:a.name,price:Number(a.price)})) }); window.alert("Добавлено в заказ"); }}>Добавить в заказ</button>
              </div>
            </article>
          ))}
        </div>

        {loaded && products.length === 0 && <div className="catalog-note">Каталог скоро наполнится авторскими изделиями. Пока можно оформить индивидуальный запрос.</div>}
        <div className="catalog-note">Наличие, свободное время изготовления и получения подтверждаются при оформлении заявки. Дополнительный декор и индивидуальный дизайн рассчитываются отдельно.</div>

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
