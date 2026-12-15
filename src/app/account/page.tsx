"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  marketing_consent: boolean;
};

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [lastName, setLastName] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const supabase = getSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }
      setIsOwner(user.app_metadata?.role === "owner");
      const { data, error: profileError } = await supabase.from("profiles")
        .select("id, first_name, last_name, email, phone, marketing_consent")
        .eq("id", user.id)
        .single();
      if (!alive) return;
      if (profileError || !data) {
        setError("Не удалось загрузить профиль.");
      } else {
        setProfile(data as Profile);
        setLastName(data.last_name ?? "");
        setMarketing(Boolean(data.marketing_consent));
      }
      setBusy(false);
    }
    void load();
    return () => { alive = false; };
  }, [router]);

  async function saveProfile() {
    if (!profile) return;
    setSaving(true); setError(""); setMessage("");
    const { error: updateError } = await getSupabaseBrowserClient().from("profiles")
      .update({ last_name: lastName.trim() || null, marketing_consent: marketing, updated_at: new Date().toISOString() })
      .eq("id", profile.id);
    if (updateError) setError("Не удалось сохранить изменения.");
    else {
      setProfile({ ...profile, last_name: lastName.trim() || null, marketing_consent: marketing });
      setMessage("Изменения сохранены.");
    }
    setSaving(false);
  }

  async function signOut() {
    await getSupabaseBrowserClient().auth.signOut();
    router.push("/");
  }

  if (busy) return <main className="auth-shell"><div className="auth-card">Загружаем личный кабинет…</div></main>;

  return (
    <main className="account-shell">
      <header className="container header account-header">
        <Link className="brand" href="/">сахар<span>ОК</span></Link>
        <nav className="nav"><Link href="/catalog">Каталог</Link><Link href="/">На главную</Link>{isOwner && <Link href="/admin">Админ-панель</Link>}</nav>
        <button className="account-logout" onClick={signOut}>Выйти</button>
      </header>
      <section className="container account-content">
        <div className="eyebrow">Личный кабинет</div>
        <h1 className="display">Здравствуйте, {profile?.first_name ?? "гость"}.</h1>
        <p className="account-intro">Здесь можно управлять контактами и следить за своими заказами.</p>
        {isOwner && <p className="admin-shortcut"><Link href="/admin">Открыть панель владельца →</Link></p>}
        <div className="account-grid">
          <section className="account-panel">
            <h2>Мои данные</h2>
            <div className="account-readonly"><span>Имя</span><strong>{profile?.first_name}</strong></div>
            <div className="account-readonly"><span>Email</span><strong>{profile?.email ?? "Не указан"}</strong></div>
            <div className="account-readonly"><span>Телефон</span><strong>{profile?.phone ?? "Не указан"}</strong></div>
            <label className="account-label">Фамилия (необязательно)<input value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={100} placeholder="Добавить фамилию" /></label>
            <label className="auth-check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span>Получать новости и предложения сахарОК.</span></label>
            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-message">{message}</p>}
            <button className="button button-dark" onClick={saveProfile} disabled={saving}>{saving ? "Сохраняем…" : "Сохранить изменения"}</button>
          </section>
          <section className="account-panel">
            <h2>История заказов</h2>
            <div className="account-empty">
              <span className="account-empty-mark">✳</span>
              <strong>Пока нет заказов</strong>
              <p>Когда вы оформите первый заказ, его статус и детали появятся здесь.</p>
              <Link className="button button-outline" href="/catalog">Перейти в каталог</Link>
            </div>
          </section>
          <section className="account-panel">
            <h2>Адреса доставки</h2>
            <p className="account-muted">Адрес можно будет сохранить при оформлении первого заказа.</p>
          </section>
        </div>
      </section>
    </main>
  );
}
