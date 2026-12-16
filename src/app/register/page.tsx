"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "email" | "phone";

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("email");
  const [nextPath, setNextPath] = useState("/account");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [challengeId, setChallengeId] = useState("");
  const [callTo, setCallTo] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { setNextPath(new URLSearchParams(window.location.search).get("next") || "/account"); }, []);

  useEffect(() => () => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (!challengeId || phoneVerified) return;
    pollRef.current = setInterval(async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error: invokeError } = await supabase.functions.invoke("flashcall-status", {
          body: { challengeId },
        });
        if (invokeError) throw invokeError;
        if (data?.status === "CONFIRMED") {
          setPhoneVerified(true);
          setMessage("Номер подтверждён. Теперь можно создать аккаунт.");
          if (pollRef.current) clearInterval(pollRef.current);
          if (timerRef.current) clearInterval(timerRef.current);
        } else if (data?.status === "EXPIRED") {
          setError("Время проверки истекло. Запросите новый номер.");
          if (pollRef.current) clearInterval(pollRef.current);
          if (timerRef.current) clearInterval(timerRef.current);
        }
      } catch {
        setError("Не удалось проверить звонок. Попробуйте обновить статус позже.");
      }
    }, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [challengeId, phoneVerified]);

  useEffect(() => {
    if (!challengeId || phoneVerified || secondsLeft <= 0) return;
    timerRef.current = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [challengeId, phoneVerified, secondsLeft > 0]);

  function phoneE164(value: string) {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("7") || digits.startsWith("8")) digits = digits.slice(1);
    return "+7" + digits.slice(0, 10);
  }

  function formatPhoneInput(value: string) {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("7") || digits.startsWith("8")) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    if (!digits) return "";
    let formatted = "+7 (" + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ")";
    if (digits.length > 3) formatted += " " + digits.slice(3, 6);
    if (digits.length > 6) formatted += "-" + digits.slice(6, 8);
    if (digits.length > 8) formatted += "-" + digits.slice(8, 10);
    return formatted;
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setMessage("");
    setChallengeId("");
    setCallTo("");
    setPhoneVerified(false);
    setSecondsLeft(0);
    if (pollRef.current) clearInterval(pollRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  async function startPhoneCheck() {
    setError("");
    if (!/^\+79\d{9}$/.test(phoneE164(phone))) {
      setError("Введите мобильный номер полностью: +7 и 10 цифр, начиная с 9.");
      return;
    }
    setMessage("");
    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: invokeError } = await supabase.functions.invoke("flashcall-start", {
        body: { phone: phoneE164(phone) },
      });
      if (invokeError) throw invokeError;
      if (!data?.challengeId || !data?.callTo) throw new Error(data?.error ?? "Не удалось получить номер для звонка.");
      setChallengeId(data.challengeId);
      setCallTo(data.callTo);
      setSecondsLeft(Number(data.expiresIn ?? 60));
      setPhoneVerified(false);
      setMessage("Позвоните на номер ниже со своего телефона. Не нужно дожидаться ответа.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось начать проверку.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) return setError("Пароль должен содержать не менее 8 символов.");
    if (password !== passwordAgain) return setError("Пароли не совпадают.");
    if (!termsAccepted) return setError("Необходимо согласиться с документами.");
    if (mode === "phone" && !phoneVerified) return setError("Сначала подтвердите номер звонком.");

    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const body = mode === "email"
        ? { mode, firstName, email: email.trim().toLowerCase(), password, termsAccepted, marketingConsent }
        : { mode, firstName, phone: phoneE164(phone), password, termsAccepted, marketingConsent, challengeId };

      const { data, error: registerError } = await supabase.functions.invoke("register-account", { body });
      if (registerError) throw registerError;
      if (!data?.ok) throw new Error(data?.error ?? "Не удалось создать аккаунт.");

      if (mode === "phone") {
        const { data: loginData, error: loginError } = await supabase.functions.invoke("login-phone", {
          body: { phone: phoneE164(phone), password },
        });
        if (loginError || !loginData?.access_token || !loginData?.refresh_token) {
          setMessage("Аккаунт создан. Теперь войдите по номеру телефона и паролю.");
          const next = new URLSearchParams(window.location.search).get("next");
          router.push("/login" + (next ? "?next=" + encodeURIComponent(next) : ""));
          return;
        }
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: loginData.access_token,
          refresh_token: loginData.refresh_token,
        });
        if (sessionError) throw sessionError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(), password,
        });
        if (signInError) {
          setMessage("Аккаунт создан. Теперь войдите, используя указанные данные.");
          const next = new URLSearchParams(window.location.search).get("next");
          router.push("/login" + (next ? "?next=" + encodeURIComponent(next) : ""));
          return;
        }
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать аккаунт.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <section className="auth-card">
        <div className="eyebrow">Добро пожаловать</div>
        <h1 className="display">Создать аккаунт</h1>
        <p className="auth-lead">Чтобы оформлять заказы и следить за их статусом.</p>

        <div className="auth-switch" role="tablist" aria-label="Способ регистрации">
          <button type="button" className={mode === "email" ? "active" : ""} onClick={() => switchMode("email")}>По email</button>
          <button type="button" className={mode === "phone" ? "active" : ""} onClick={() => switchMode("phone")}>По телефону</button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label>Ваше имя<input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" required maxLength={80} placeholder="Как к вам обращаться" /></label>
          {mode === "email" ? (
            <label>Электронная почта<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="name@example.com" /></label>
          ) : (
            <>
              <label>Номер телефона<input type="tel" value={phone} onChange={(e) => { setPhone(formatPhoneInput(e.target.value)); setPhoneVerified(false); setChallengeId(""); setCallTo(""); }} autoComplete="tel" required inputMode="tel" placeholder="+7 (9__) ___-__-__" /></label>
              <button className="button button-outline auth-wide" type="button" onClick={startPhoneCheck} disabled={busy || phoneVerified || !/^\+79\d{9}$/.test(phoneE164(phone))}>
                {busy ? "Подождите…" : phoneVerified ? "Номер подтверждён" : "Получить номер для звонка"}
              </button>
              {callTo && (
                <div className="call-panel">
                  <span className="call-caption">Позвоните на этот номер</span>
                  <a className="call-number" href={`tel:${callTo.replace(/[^+0-9]/g, "")}`}>{callTo}</a>
                  <span className="call-caption">{phoneVerified ? "Номер успешно подтверждён" : `Осталось около ${secondsLeft} сек. · Проверяем автоматически`}</span>
                </div>
              )}
            </>
          )}
          <label>Пароль<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required minLength={8} placeholder="Не менее 8 символов" /></label>
          <label>Повторите пароль<input type="password" value={passwordAgain} onChange={(e) => setPasswordAgain(e.target.value)} autoComplete="new-password" required minLength={8} placeholder="Ещё раз пароль" /></label>

          <label className="auth-check"><input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} required /><span>Я принимаю <Link href="/privacy">Политику конфиденциальности</Link> и <Link href="/terms">условия использования</Link>.</span></label>
          <label className="auth-check"><input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} /><span>Хочу получать новости и предложения сахарОК.</span></label>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="button button-dark auth-wide" type="submit" disabled={busy || (mode === "phone" && !phoneVerified)}>
            {busy ? "Создаём аккаунт…" : "Создать аккаунт"}
          </button>
        </form>

        <p className="auth-bottom">Уже есть аккаунт? <Link href={"/login?next=" + encodeURIComponent(new URLSearchParams(window.location.search).get("next") || "/account")}>Войти</Link></p>
        <Link className="auth-back" href="/">← Вернуться на главную</Link>
      </section>
    </main>
  );
}
