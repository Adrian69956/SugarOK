"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "email" | "phone";

export default function ForgotPasswordPage() {
  const [mode, setMode] = useState<Mode>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+7");
  const [challengeId, setChallengeId] = useState("");
  const [callTo, setCallTo] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [verified, setVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  useEffect(() => {
    if (!challengeId || verified) return;
    pollRef.current = setInterval(async () => {
      try {
        const { data, error: invokeError } = await getSupabaseBrowserClient().functions.invoke("flashcall-status", { body: { challengeId } });
        if (invokeError) throw invokeError;
        if (data?.status === "CONFIRMED") {
          setVerified(true);
          setMessage("Номер подтверждён. Укажите новый пароль.");
          if (pollRef.current) clearInterval(pollRef.current);
        } else if (data?.status === "EXPIRED") {
          setError("Время проверки истекло. Запросите новый звонок.");
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch {
        setError("Не удалось проверить звонок.");
      }
    }, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [challengeId, verified]);

  useEffect(() => {
    if (!challengeId || verified || secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [challengeId, verified, secondsLeft > 0]);

  async function startPhoneCheck() {
    setError(""); setMessage(""); setBusy(true);
    try {
      const { data, error: invokeError } = await getSupabaseBrowserClient().functions.invoke("flashcall-start", { body: { phone: phone.trim() } });
      if (invokeError) throw invokeError;
      if (!data?.challengeId) throw new Error(data?.error ?? "Не удалось начать проверку.");
      setChallengeId(data.challengeId); setCallTo(data.callTo); setSecondsLeft(Number(data.expiresIn ?? 60)); setVerified(false);
      setMessage("Позвоните на номер ниже со своего телефона.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось начать проверку.");
    } finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (mode === "email") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage("Если аккаунт с такой почтой существует, мы отправили ссылку для восстановления.");
      } else {
        if (!verified || !challengeId) throw new Error("Сначала подтвердите номер звонком.");
        if (newPassword.length < 8) throw new Error("Новый пароль должен содержать не менее 8 символов.");
        const { data, error: invokeError } = await supabase.functions.invoke("reset-phone-password", {
          body: { phone: phone.trim(), challengeId, newPassword },
        });
        if (invokeError) throw invokeError;
        if (!data?.ok) throw new Error(data?.error ?? "Не удалось обновить пароль.");
        setMessage("Пароль изменён. Теперь можно войти.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось восстановить пароль.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <section className="auth-card">
        <div className="eyebrow">Поможем вернуться</div>
        <h1 className="display">Восстановить пароль</h1>
        <div className="auth-switch" role="tablist">
          <button type="button" className={mode === "email" ? "active" : ""} onClick={() => { setMode("email"); setError(""); setMessage(""); }}>По email</button>
          <button type="button" className={mode === "phone" ? "active" : ""} onClick={() => { setMode("phone"); setError(""); setMessage(""); }}>По телефону</button>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {mode === "email" ? (
            <label>Электронная почта<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="name@example.com" /></label>
          ) : (
            <>
              <label>Номер телефона<input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setVerified(false); setChallengeId(""); setCallTo(""); }} required /></label>
              <button type="button" className="button button-outline auth-wide" onClick={startPhoneCheck} disabled={busy || verified}>{verified ? "Номер подтверждён" : "Получить номер для звонка"}</button>
              {callTo && <div className="call-panel"><span className="call-caption">Позвоните на этот номер</span><a className="call-number" href={`tel:${callTo.replace(/[^+0-9]/g, "")}`}>{callTo}</a><span className="call-caption">{verified ? "Номер подтверждён" : `Осталось около ${secondsLeft} сек.`}</span></div>}
              {verified && <label>Новый пароль<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required placeholder="Не менее 8 символов" /></label>}
            </>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="button button-dark auth-wide" type="submit" disabled={busy || (mode === "phone" && !verified)}>{busy ? "Подождите…" : mode === "email" ? "Отправить ссылку" : "Изменить пароль"}</button>
        </form>
        <p className="auth-bottom"><Link href="/login">Вернуться ко входу</Link></p>
      </section>
    </main>
  );
}
