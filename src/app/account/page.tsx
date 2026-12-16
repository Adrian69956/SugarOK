"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type CustomerOrder = { id:string; order_number:number; status:string; requested_date:string; fulfillment:string; total:number; created_at:string; };
type CustomRequest = { id:string; event_date:string; status:string; desired_weight:number|null; portions:number|null; estimated_price:number|null; created_at:string };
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
  const [reminderHours, setReminderHours] = useState("24");
  const [statusNotifications, setStatusNotifications] = useState(true);
  const [reminderSaved, setReminderSaved] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [customRequests,setCustomRequests]=useState<CustomRequest[]>([]);
  const [notifications, setNotifications] = useState<{id:string;title:string;body:string;created_at:string;read_at:string|null}[]>([]);
  const [newPhone,setNewPhone]=useState("");
  const [newEmail,setNewEmail]=useState("");
  const [challengeId,setChallengeId]=useState("");
  const [callTo,setCallTo]=useState("");
  const [contactBusy,setContactBusy]=useState(false);
  const [contactMessage,setContactMessage]=useState("");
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
      const [{ data, error: profileError }, { data: orderRows }, { data: notificationRows }, { data: customRows }, { data: preferences }] = await Promise.all([
        supabase.from("profiles").select("id, first_name, last_name, email, phone, marketing_consent").eq("id", user.id).single(),
        supabase.from("orders").select("id,order_number,status,requested_date,fulfillment,total,created_at").order("created_at", { ascending:false }),
        supabase.from("user_notifications").select("id,title,body,created_at,read_at").order("created_at", { ascending:false }).limit(10),
        supabase.from("custom_order_requests").select("id,event_date,status,desired_weight,portions,estimated_price,created_at").order("created_at",{ascending:false}),
        supabase.from("customer_notification_preferences").select("reminder_hours,status_notifications").eq("user_id", user.id).maybeSingle()
      ]);
      if (alive) { setOrders((orderRows || []) as CustomerOrder[]); setNotifications(notificationRows || []); setCustomRequests((customRows||[]) as CustomRequest[]); if(preferences){setReminderHours(String(preferences.reminder_hours??24));setStatusNotifications(Boolean(preferences.status_notifications));} }
      if (!alive) return;
      if (profileError || !data) {
        setError("Не удалось загрузить профиль.");
      } else {
        setProfile(data as Profile);
        setNewEmail(data.email ?? "");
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


  async function startPhoneChange() {
    setContactBusy(true); setError(""); setContactMessage("");
    const phone = newPhone.trim();
    if (!/^\\+7\\d{10}$/.test(phone)) { setError("Введите номер в формате +79991234567."); setContactBusy(false); return; }
    const {data,error:callError}=await getSupabaseBrowserClient().functions.invoke("flashcall-start",{body:{phone}});
    if(callError||!data?.challengeId){setError(data?.error||"Не удалось начать проверку FlashCall.");setContactBusy(false);return;}
    setChallengeId(data.challengeId);setCallTo(data.callTo||"");setContactMessage("Позвоните на указанный номер, затем нажмите «Проверить звонок».");setContactBusy(false);
  }
  async function verifyPhoneChange() {
    setContactBusy(true);setError("");setContactMessage("");
    const db=getSupabaseBrowserClient();
    const {data:status,error:statusError}=await db.functions.invoke("flashcall-status",{body:{challengeId}});
    if(statusError||status?.status!=="CONFIRMED"){setError(status?.error||"Звонок пока не подтверждён.");setContactBusy(false);return;}
    const {data,error:changeError}=await db.functions.invoke("change-phone",{body:{phone:newPhone.trim(),challengeId}});
    if(changeError||!data?.ok){setError(data?.error||"Не удалось изменить телефон.");setContactBusy(false);return;}
    if(profile)setProfile({...profile,phone:newPhone.trim()});
    setNewPhone("");setChallengeId("");setCallTo("");setContactMessage("Телефон успешно подтверждён и изменён.");setContactBusy(false);
  }
  async function changeEmail() {
    setContactBusy(true);setError("");setContactMessage("");
    const value=newEmail.trim().toLowerCase();
    if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value)){setError("Введите корректный email.");setContactBusy(false);return;}
    const {error:emailError}=await getSupabaseBrowserClient().auth.updateUser({email:value});
    if(emailError)setError(emailError.message);else setContactMessage("Отправили письмо для подтверждения нового email. Адрес изменится после перехода по ссылке.");
    setContactBusy(false);
  }

  async function saveNotificationPreferences() {
    setError(""); setReminderSaved("");
    const hours = Number(reminderHours);
    if (!Number.isInteger(hours) || hours < 1 || hours > 336) { setError("Укажите от 1 до 336 часов."); return; }
    const { error: preferenceError } = await getSupabaseBrowserClient().from("customer_notification_preferences").upsert({
      user_id: profile?.id, reminder_hours: hours, status_notifications: statusNotifications, updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (preferenceError) setError("Не удалось сохранить настройки уведомлений: " + preferenceError.message);
    else setReminderSaved("Настройки напоминаний сохранены.");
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
            <div className="contact-change"><h3>Изменить email</h3>
              <label className="account-label">Новый email<input type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)} placeholder="name@example.com"/></label>
              <button className="button button-outline" type="button" disabled={contactBusy} onClick={changeEmail}>Отправить письмо подтверждения</button>
            </div>
            <div className="contact-change"><h3>Изменить телефон</h3>
              <label className="account-label">Новый номер<input value={newPhone} onChange={e=>setNewPhone(e.target.value)} placeholder="+7 999 123-45-67"/></label>
              <button className="button button-outline" type="button" disabled={contactBusy} onClick={startPhoneChange}>Получить номер для звонка</button>
              {callTo&&<div className="call-panel"><span className="call-caption">Позвоните с нового номера на</span><strong className="call-number">{callTo}</strong><button className="button button-dark" type="button" disabled={contactBusy} onClick={verifyPhoneChange}>Проверить звонок и сохранить</button></div>}
            </div>
            {contactMessage&&<p className="auth-message">{contactMessage}</p>}
            <label className="auth-check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span>Получать новости и предложения сахарОК.</span></label>
            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-message">{message}</p>}
            <button className="button button-dark" onClick={saveProfile} disabled={saving}>{saving ? "Сохраняем…" : "Сохранить изменения"}</button>
          </section>
          <section className="account-panel">
            <h2>История заказов</h2>
            {orders.length === 0 ? <div className="account-empty"><span className="account-empty-mark">✳</span><strong>Пока нет заказов</strong><p>Когда вы оформите первый заказ, его статус и детали появятся здесь.</p><Link className="button button-outline" href="/catalog">Перейти в каталог</Link></div> : orders.map(order => <Link className="customer-order-row" href={"/order?id="+order.id} key={order.id}><div><strong>Заказ №{order.order_number}</strong><small>{new Date(order.requested_date+"T12:00:00").toLocaleDateString("ru-RU")} · {order.fulfillment==="pickup"?"Самовывоз":"Доставка"}</small></div><span>{({pending:"Ожидает подтверждения",confirmed:"Подтверждён",in_production:"В производстве",ready:"Готов",completed:"Завершён",cancelled:"Отменён"} as Record<string,string>)[order.status]||order.status}</span><b>{new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:0}).format(Number(order.total))}</b></Link>)}
          </section>
          <section className="account-panel"><h2>Индивидуальные заказы</h2>{customRequests.length===0?<div className="account-empty"><strong>Пока нет индивидуальных запросов</strong><p>Можно отправить идею торта или десерта на заказ.</p><Link className="button button-outline" href="/custom-order">Создать запрос</Link></div>:customRequests.map(r=><div className="customer-order-row" key={r.id}><div><strong>Запрос №{r.id.slice(0,8)}</strong><small>Мероприятие: {new Date(r.event_date+"T12:00:00").toLocaleDateString("ru-RU")}{r.desired_weight?" · "+r.desired_weight+" кг":""}{r.portions?" · "+r.portions+" порций":""}</small></div><span>{({pending:"На рассмотрении",reviewing:"Рассматриваем",quoted:"Цена предложена",confirmed:"Согласован",declined:"Отклонён",completed:"Завершён"} as Record<string,string>)[r.status]||r.status}</span>{r.estimated_price!=null&&<b>{new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:0}).format(Number(r.estimated_price))}</b>}</div>)}<Link className="text-link" href="/custom-order">Новый индивидуальный запрос</Link></section>
          <section className="account-panel">
            <h2>Напоминания о заказах</h2>
            <p className="account-muted">Выберите, за сколько часов до согласованного времени получения напомнить о заказе. Уведомления об изменении статуса можно включить или отключить.</p>
            <label className="account-label">Напомнить за (часов)<input type="number" min="1" max="336" step="1" value={reminderHours} onChange={e=>setReminderHours(e.target.value)} /></label>
            <label className="auth-check"><input type="checkbox" checked={statusNotifications} onChange={e=>setStatusNotifications(e.target.checked)} /><span>Получать уведомления о подтверждении и изменениях статуса</span></label>
            {reminderSaved && <p className="auth-message">{reminderSaved}</p>}
            <button className="button button-dark" type="button" onClick={saveNotificationPreferences}>Сохранить настройки</button>
          </section>
          <section className="account-panel"><h2>Уведомления</h2>{notifications.length===0?<p className="account-muted">Пока уведомлений нет.</p>:notifications.map(n=><div className="customer-notification" key={n.id}><strong>{n.title}</strong><p>{n.body}</p><small>{new Date(n.created_at).toLocaleString("ru-RU")}</small></div>)}</section>
          <section className="account-panel">
            <h2>Адреса доставки</h2>
            <p className="account-muted">Адрес можно будет сохранить при оформлении первого заказа.</p>
          </section>
        </div>
      </section>
    </main>
  );
}
