"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const value = identity.trim();
      if (value.includes("@")) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: value.toLowerCase(), password,
        });
        if (signInError) throw signInError;
      } else {
        const { data, error: invokeError } = await supabase.functions.invoke("login-phone", {
          body: { phone: value, password },
        });
        if (invokeError || !data?.access_token || !data?.refresh_token) throw new Error("Неверный номер или пароль.");
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        });
        if (sessionError) throw sessionError;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
    } catch {
      setError("Не удалось войти. Проверьте email или телефон и пароль.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <section className="auth-card">
        <div className="eyebrow">Рады вас видеть</div>
        <h1 className="display">Войти в аккаунт</h1>
        <p className="auth-lead">Ваши заказы и любимые десерты — в одном месте.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>Email или номер телефона<input value={identity} onChange={(e) => setIdentity(e.target.value)} autoComplete="username" required placeholder="name@example.com или +79991234567" /></label>
          <label>Пароль<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark auth-wide" type="submit" disabled={busy}>{busy ? "Входим…" : "Войти"}</button>
        </form>
        <div className="auth-links"><Link href="/forgot-password">Забыли пароль?</Link><Link href={"/register?next=" + encodeURIComponent(new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("next") || "/account")}>Создать аккаунт</Link></div>
        <Link className="auth-back" href="/">← Вернуться на главную</Link>
      </section>
    </main>
  );
}
