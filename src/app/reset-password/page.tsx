"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (password.length < 8) return setError("Пароль должен содержать не менее 8 символов.");
    if (password !== again) return setError("Пароли не совпадают.");
    setBusy(true);
    try {
      const { error: updateError } = await getSupabaseBrowserClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      router.push("/account");
    } catch {
      setError("Ссылка недействительна или устарела. Запросите восстановление ещё раз.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <section className="auth-card">
        <div className="eyebrow">Новый пароль</div>
        <h1 className="display">Обновить пароль</h1>
        <form className="auth-form" onSubmit={submit}>
          <label>Новый пароль<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required /></label>
          <label>Повторите пароль<input type="password" value={again} onChange={(e) => setAgain(e.target.value)} minLength={8} required /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark auth-wide" disabled={busy}>{busy ? "Сохраняем…" : "Сохранить пароль"}</button>
        </form>
      </section>
    </main>
  );
}
