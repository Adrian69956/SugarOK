"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { addCartLine, readCart, type CartLine } from "@/lib/cart";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        initData: string;
        initDataUnsafe?: { user?: { first_name?: string; username?: string } };
        colorScheme?: string;
      };
    };
  }
}

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  base_price: number;
  image_url: string | null;
  lead_time_days: number;
  is_custom_order: boolean;
};

export default function TelegramMiniAppPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [filter, setFilter] = useState("Все");
  const [view, setView] = useState<"menu" | "catalog">("menu");
  const [linkMessage, setLinkMessage] = useState("");

  useEffect(() => {
    const app = window.Telegram?.WebApp;
    app?.ready();
    app?.expand();
    const db = getSupabaseBrowserClient();
    Promise.all([
      db.from("products").select("id,name,description,category,base_price,image_url,lead_time_days,is_custom_order").eq("is_active", true).order("sort_order"),
      db.auth.getUser()
    ]).then(async ([productResult, authResult]) => {
      setProducts((productResult.data || []) as Product[]);
      setSignedIn(Boolean(authResult.data.user));
      if (authResult.data.user && app?.initData) {
        const { error } = await db.functions.invoke("telegram-link", { body: { initData: app.initData } });
        setLinkMessage(error ? "Не удалось связать Telegram с аккаунтом. Можно продолжить оформление." : "Telegram подключён к вашему аккаунту.");
      }
      setLoaded(true);
    });
    const syncCart = () => setCart(readCart());
    syncCart();
    window.addEventListener("sugarok-cart-change", syncCart);
    return () => window.removeEventListener("sugarok-cart-change", syncCart);
  }, []);

  const categories = useMemo(() => ["Все", ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const visible = filter === "Все" ? products : products.filter((p) => p.category === filter);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const money = (value: number) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(Number(value) || 0);

  return (
    <main className="miniapp-shell">
      <header className="miniapp-header">
        <div><Link href="/miniapp" className="miniapp-brand">сахар<span>ОК</span></Link><p>Авторская кондитерская · Новосибирск</p></div>
        <Link href={signedIn ? "/account" : "/login?next=/miniapp"} className="miniapp-account">{signedIn ? "Кабинет" : "Войти"}</Link>
      </header>
      {linkMessage && <p className="miniapp-link-message">{linkMessage}</p>}
      <section className="miniapp-hero">
        <span className="miniapp-eyebrow">Добро пожаловать в сахарОК</span>
        <h1>Домашние десерты<br /><em>с теплом и любовью.</em></h1>
        <p>Выберите, что хотите сделать — каталог, индивидуальный заказ или помощь кондитера всегда под рукой.</p>
        <div className="miniapp-menu">
          <button className="miniapp-menu-primary" onClick={() => setView("catalog")}>Открыть каталог <span>→</span></button>
          <Link href="/custom-order" className="miniapp-menu-link">Индивидуальный заказ <span>↗</span></Link>
          <Link href="/account" className="miniapp-menu-link">Мои заказы и статусы <span>↗</span></Link>
          <a href="https://t.me/sugarok_orders_bot?start=contact" className="miniapp-menu-link" target="_blank" rel="noreferrer">Связаться с кондитером <span>↗</span></a>
        </div>
      </section>
      {view === "catalog" && <section className="miniapp-catalog" id="miniapp-catalog">
        <div className="miniapp-section-heading"><div><span className="miniapp-eyebrow">Наша витрина</span><h2>Каталог</h2></div><span>{loaded ? visible.length + " позиций" : "Загружаем…"}</span></div>
        <div className="miniapp-filters">
          {categories.map((category) => <button key={category} className={filter === category ? "active" : ""} onClick={() => setFilter(category)}>{category}</button>)}
        </div>
        <div className="miniapp-products">
          {visible.map((product) => (
            <article className="miniapp-product" key={product.id}>
              <div className="miniapp-product-image">{product.image_url ? <img src={product.image_url} alt={product.name} /> : <span>сахарОК</span>}<small>{product.is_custom_order ? "На заказ" : product.category}</small></div>
              <div className="miniapp-product-info">
                <div><h3>{product.name}</h3><b>{Number(product.base_price) > 0 ? "от " + money(product.base_price) : "Цена по запросу"}</b></div>
                <p>{product.description || "Минимальный срок изготовления — " + product.lead_time_days + " дн."}</p>
                <button onClick={() => { addCartLine({ product_id: product.id, name: product.name, base_price: Number(product.base_price), quantity: 1, image_url: product.image_url, addon_ids: [], addons: [] }); setCart(readCart()); }}>Добавить в корзину</button>
              </div>
            </article>
          ))}
          {loaded && products.length === 0 && <p className="miniapp-empty">Каталог скоро наполнится. А пока можно оформить индивидуальный заказ.</p>}
        </div>
      </section>}
      {view === "catalog" && <div className="miniapp-back-row"><button onClick={() => setView("menu")}>← Главное меню</button><Link href="/custom-order">Индивидуальный заказ</Link></div>}
      {false && <section className="miniapp-custom">
        <span className="miniapp-eyebrow">Особенный повод?</span>
        <h2>Создадим торт<br /><em>по вашей идее.</em></h2>
        <p>Расскажите о вкусе, весе, оформлении и дате — кондитер свяжется с вами для согласования.</p>
        <Link href="/custom-order">Оформить индивидуальный заказ</Link>
      </section>}
      <footer className="miniapp-footer"><Link href="/catalog">Полная версия сайта</Link><span>Новосибирск · сахарОК</span></footer>
      <div className="miniapp-bottom-bar">
        <Link href={signedIn ? "/account" : "/login?next=/miniapp"}>{signedIn ? "Мой кабинет" : "Войти / регистрация"}</Link>
        <Link className="miniapp-cart-button" href="/checkout">Корзина · {cartCount}</Link>
      </div>
    </main>
  );
}
