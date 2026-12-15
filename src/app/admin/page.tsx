"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let alive = true;
    async function verifyOwner() {
      const { data: { user } } = await getSupabaseBrowserClient().auth.getUser();
      if (!alive) return;
      if (!user) {
        router.replace("/login?next=/admin");
        return;
      }
      setEmail(user.email ?? user.phone ?? "");
      setAllowed(user.app_metadata?.role === "owner");
      setChecking(false);
    }
    void verifyOwner();
    return () => { alive = false; };
  }, [router]);

  if (checking) return <main className="auth-shell"><div className="auth-card">Проверяем доступ…</div></main>;

  if (!allowed) return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="eyebrow">сахарОК · доступ ограничен</div>
        <h1 className="display">Панель владельца</h1>
        <p className="auth-lead">У аккаунта {email || "пользователя"} пока нет прав администратора.</p>
        <p className="account-muted">Доступ выдаётся владельцу вручную и не может быть включён самим покупателем.</p>
        <Link className="button button-dark auth-wide" href="/account">Вернуться в мой аккаунт</Link>
      </section>
    </main>
  );

  return (
    <main className="account-shell">
      <header className="container header account-header">
        <Link className="brand" href="/">сахар<span>ОК</span></Link>
        <nav className="nav"><Link href="/catalog">Каталог</Link><Link href="/account">Личный кабинет</Link></nav>
        <Link className="account-logout" href="/">На сайт</Link>
      </header>
      <section className="container account-content">
        <div className="eyebrow">сахарОК · управление</div>
        <h1 className="display">Панель владельца.</h1>
        <p className="account-intro">Здравствуйте! Здесь будет рабочее место кондитерской: заказы, изделия и производственный календарь.</p>
        <div className="admin-grid">
          <article className="account-panel"><span className="admin-icon">01</span><h2>Заказы</h2><p className="account-muted">Заявки покупателей, подтверждение стоимости, даты и статусы.</p><span className="admin-state">Следующий модуль</span></article>
          <article className="account-panel"><span className="admin-icon">02</span><h2>Каталог</h2><p className="account-muted">Добавление изделий, фотографии, состав, аллергены и цены.</p><span className="admin-state">Следующий модуль</span></article>
          <article className="account-panel"><span className="admin-icon">03</span><h2>Производство</h2><p className="account-muted">Дневные лимиты, закрытые даты и сроки изготовления.</p><span className="admin-state">Следующий модуль</span></article>
          <article className="account-panel"><span className="admin-icon">04</span><h2>Настройки</h2><p className="account-muted">Доставка, самовывоз и контактная информация кондитерской.</p><span className="admin-state">Следующий модуль</span></article>
        </div>
      </section>
    </main>
  );
}
