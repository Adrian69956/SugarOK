"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Product = { id:string; name:string; slug:string; description:string; category:string; base_price:number; image_url:string|null; lead_time_days:number; is_custom_order:boolean; is_active:boolean; payment_terms:string|null };
type Order = { id:string; order_number:number; status:string; fulfillment:string; requested_date:string; customer_name:string; customer_phone:string; total:number; created_at:string; customer_note:string|null };
type Day = { day:string; daily_limit:number; is_closed:boolean; note:string|null };
type Tab = "overview"|"orders"|"products"|"production"|"settings";

const statusLabels:Record<string,string>={pending:"Новая заявка",confirmed:"Подтверждён",in_production:"В производстве",ready:"Готов",completed:"Завершён",cancelled:"Отменён"};
const money=(n:number)=>new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:0}).format(Number(n)||0);

export default function AdminPage(){
 const router=useRouter();
 const [tab,setTab]=useState<Tab>("overview");
 const [checking,setChecking]=useState(true);
 const [allowed,setAllowed]=useState(false);
 const [products,setProducts]=useState<Product[]>([]);
 const [orders,setOrders]=useState<Order[]>([]);
 const [days,setDays]=useState<Day[]>([]);
 const [loading,setLoading]=useState(false);
 const [notice,setNotice]=useState("");
 const [error,setError]=useState("");
 const [telegramSetupBusy,setTelegramSetupBusy]=useState(false);
 const [name,setName]=useState("");
 const [category,setCategory]=useState("Торты");
 const [price,setPrice]=useState("0");
 const [description,setDescription]=useState("");
 const [image,setImage]=useState("");
 const [lead,setLead]=useState("1");
 const [custom,setCustom]=useState(false);
 const [productPayment,setProductPayment]=useState("");
 const [day,setDay]=useState(new Date().toISOString().slice(0,10));
 const [limit,setLimit]=useState("5");
 const [closed,setClosed]=useState(false);
 const [dayNote,setDayNote]=useState("");
 const [pickup,setPickup]=useState("");
 const [delivery,setDelivery]=useState("Доставка по Новосибирску. Стоимость согласуем после заявки.");
 const [payment,setPayment]=useState("Предоплата по реквизитам согласуется после подтверждения заказа. Остаток — при получении.");

 const loadData=useCallback(async()=>{
  setLoading(true);setError("");
  const db=getSupabaseBrowserClient();
  const [p,o,d,s]=await Promise.all([
   db.from("products").select("*").order("sort_order").order("created_at",{ascending:false}),
   db.from("orders").select("id,order_number,status,fulfillment,requested_date,customer_name,customer_phone,total,created_at,customer_note").order("created_at",{ascending:false}).limit(100),
   db.from("production_days").select("*").order("day",{ascending:true}).limit(90),
   db.from("store_settings").select("key,value").in("key",["pickup_address","delivery_info","payment_info"])
  ]);
  if(p.error||o.error||d.error||s.error){setError("Не удалось загрузить данные. Проверьте доступ к таблицам и политики Supabase.");}
  else{
   setProducts((p.data||[]) as Product[]);setOrders((o.data||[]) as Order[]);setDays((d.data||[]) as Day[]);
   for(const row of s.data||[]){const value=row.value?.text??row.value;if(row.key==="pickup_address")setPickup(String(value||""));if(row.key==="delivery_info")setDelivery(String(value||""));if(row.key==="payment_info")setPayment(String(value||""));}
  }
  setLoading(false);
 },[]);
 useEffect(()=>{let alive=true;(async()=>{const {data:{user}}=await getSupabaseBrowserClient().auth.getUser();if(!alive)return;if(!user){router.replace("/login?next=/admin");return;}if(user.app_metadata?.role!=="owner"){setChecking(false);return;}setAllowed(true);setChecking(false);await loadData();})();return()=>{alive=false;};},[router,loadData]);

 async function addProduct(e:React.FormEvent){e.preventDefault();setError("");setNotice("");const clean=name.trim();if(!clean){setError("Укажи название изделия.");return;}const slug=clean.toLowerCase().normalize("NFKD").replace(/[^a-z0-9а-я]+/gi,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString().slice(-5);const {error:e1}=await getSupabaseBrowserClient().from("products").insert({name:clean,slug,category,base_price:Number(price)||0,description,image_url:image.trim()||null,lead_time_days:Math.max(0,Number(lead)||0),is_custom_order:custom,is_active:true,payment_terms:productPayment.trim()||null});if(e1){setError(e1.message);return;}setName("");setDescription("");setImage("");setProductPayment("");setNotice("Изделие добавлено в каталог.");await loadData();}
 async function toggleProduct(p:Product){const {error:e1}=await getSupabaseBrowserClient().from("products").update({is_active:!p.is_active,updated_at:new Date().toISOString()}).eq("id",p.id);if(e1)setError(e1.message);else{setNotice(p.is_active?"Изделие скрыто с сайта.":"Изделие опубликовано.");await loadData();}}
 async function changeStatus(o:Order,status:string){const patch:any={status,updated_at:new Date().toISOString()};if(status==="confirmed")patch.confirmed_at=new Date().toISOString();const db=getSupabaseBrowserClient();const {error:e1}=await db.from("orders").update(patch).eq("id",o.id);if(e1)setError(e1.message);else{await db.functions.invoke("order-notifications",{body:{order_id:o.id,event:"status"}});setNotice("Статус заказа обновлён.");await loadData();}}
 async function saveDay(e:React.FormEvent){e.preventDefault();const {error:e1}=await getSupabaseBrowserClient().from("production_days").upsert({day,daily_limit:Math.max(0,Number(limit)||0),is_closed:closed,note:dayNote.trim()||null,updated_at:new Date().toISOString()});if(e1)setError(e1.message);else{setNotice("Производственный день сохранён.");setDayNote("");await loadData();}}
 async function setupTelegramBot(){
  setTelegramSetupBusy(true);setError("");setNotice("");
  const {data,error:e1}=await getSupabaseBrowserClient().functions.invoke("telegram-bot-setup",{body:{}});
  if(e1||!data?.ok)setError(data?.error||e1?.message||"Не удалось подключить команды Telegram.");
  else setNotice("Команды Telegram подключены. Можно проверить /help в боте.");
  setTelegramSetupBusy(false);
 }
 async function saveSettings(e:React.FormEvent){e.preventDefault();const db=getSupabaseBrowserClient();const rows=[{key:"pickup_address",value:{text:pickup}},{key:"delivery_info",value:{text:delivery}},{key:"payment_info",value:{text:payment}}];const {error:e1}=await db.from("store_settings").upsert(rows);if(e1)setError(e1.message);else setNotice("Настройки магазина сохранены.");}
 if(checking)return <main className="auth-shell"><div className="auth-card">Проверяем доступ…</div></main>;
 if(!allowed)return <main className="auth-shell"><section className="auth-card"><div className="eyebrow">сахарОК · доступ ограничен</div><h1 className="display">Панель владельца</h1><p className="auth-lead">У этого аккаунта нет прав владельца.</p><Link className="button button-dark auth-wide" href="/account">Вернуться в аккаунт</Link></section></main>;
 const pending=orders.filter(o=>o.status==="pending").length;
 return <main className="account-shell"><header className="container header account-header"><Link className="brand" href="/">сахар<span>ОК</span></Link><nav className="nav"><Link href="/catalog">Каталог</Link><Link href="/admin/availability">Расписание</Link><Link href="/admin/addons">Доплаты</Link><Link href="/admin/custom-orders">Индивидуальные</Link><Link href="/account">Личный кабинет</Link></nav><Link className="account-logout" href="/">На сайт</Link></header>
 <section className="container account-content admin-content"><div className="eyebrow">сахарОК · управление</div><h1 className="display">Панель владельца.</h1><p className="account-intro">Заказы, изделия и загрузка кондитерской — в одном месте.</p>
 <div className="admin-tabs">{(["overview","orders","products","production","settings"] as Tab[]).map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{({overview:"Обзор",orders:"Заказы",products:"Каталог",production:"Производство",settings:"Настройки"} as Record<Tab,string>)[t]}</button>)}</div>
 <div className="admin-custom-shortcut"><Link className="button button-dark" href="/admin/custom-orders">Индивидуальные заявки</Link></div>\n <div className="admin-custom-shortcut"><button className="button button-outline" type="button" disabled={telegramSetupBusy} onClick={setupTelegramBot}>{telegramSetupBusy?"Подключаем Telegram…":"Подключить команды Telegram-бота"}</button></div>
 {notice&&<p className="auth-message">{notice}</p>}{error&&<p className="auth-error">{error}</p>}{loading&&<p className="account-muted">Обновляем данные…</p>}
 {tab==="overview"&&<><div className="admin-stats"><article><span>Всего заказов</span><strong>{orders.length}</strong></article><article><span>Новые заявки</span><strong>{pending}</strong></article><article><span>Изделий в каталоге</span><strong>{products.length}</strong></article><article><span>Опубликовано</span><strong>{products.filter(p=>p.is_active).length}</strong></article></div><div className="account-panel"><h2>Последние заказы</h2>{orders.length===0?<p className="account-muted">Заказов пока нет. Когда покупатели начнут оформлять заявки, они появятся здесь.</p>:orders.slice(0,5).map(o=><div className="admin-order-row" key={o.id}><div><strong>Заказ №{o.order_number}</strong><small>{o.customer_name} · {new Date(o.requested_date+"T12:00:00").toLocaleDateString("ru-RU")}</small></div><span>{statusLabels[o.status]||o.status}</span><b>{money(o.total)}</b></div>)}</div></>}
 {tab==="orders"&&<div className="account-panel"><h2>Заказы и заявки</h2>{orders.length===0?<p className="account-muted">Новых заявок пока нет.</p>:orders.map(o=><article className="admin-order-card" key={o.id}><div className="admin-order-heading"><div><strong>Заказ №{o.order_number}</strong><small>{new Date(o.created_at).toLocaleString("ru-RU")}</small></div><b>{money(o.total)}</b></div><p>{o.customer_name} · {o.customer_phone}</p><p>{o.fulfillment==="pickup"?"Самовывоз":"Доставка"} · желаемая дата: {new Date(o.requested_date+"T12:00:00").toLocaleDateString("ru-RU")}</p>{o.customer_note&&<p className="account-muted">Комментарий: {o.customer_note}</p>}<p><Link className="text-link" href={"/admin/order?id="+o.id}>Открыть заказ и переписку →</Link></p><div className="admin-order-actions"><label>Статус<select value={o.status} onChange={e=>changeStatus(o,e.target.value)}>{Object.entries(statusLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label></div></article>)}</div>}
 {tab==="products"&&<div className="admin-products-layout"><form className="account-panel admin-form" onSubmit={addProduct}><h2>Добавить изделие</h2><label className="account-label">Название<input value={name} onChange={e=>setName(e.target.value)} required maxLength={160}/></label><label className="account-label">Категория<select value={category} onChange={e=>setCategory(e.target.value)}><option>Торты</option><option>Десерты</option><option>Пирожные</option><option>Индивидуальный заказ</option></select></label><label className="account-label">Базовая цена, ₽<input type="number" min="0" step="1" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="account-label">Описание<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3}/></label><label className="account-label">Ссылка на фото<input type="url" value={image} onChange={e=>setImage(e.target.value)} placeholder="https://…"/></label><label className="account-label">Минимальный срок, дней<input type="number" min="0" value={lead} onChange={e=>setLead(e.target.value)}/></label><label className="account-label">Условия предоплаты<input value={productPayment} onChange={e=>setProductPayment(e.target.value)} placeholder="Например: 30% предоплата, остаток при получении"/></label><label className="auth-check"><input type="checkbox" checked={custom} onChange={e=>setCustom(e.target.checked)}/><span>Изделие по индивидуальному заказу</span></label><button className="button button-dark" type="submit">Добавить изделие</button></form><div className="account-panel"><h2>Каталог ({products.length})</h2>{products.length===0?<p className="account-muted">Добавь первое изделие через форму.</p>:products.map(p=><div className="admin-product-row" key={p.id}><div><strong>{p.name}</strong><small>{p.category} · {money(p.base_price)} · от {p.lead_time_days} дн.</small></div><button className="admin-toggle" onClick={()=>toggleProduct(p)}>{p.is_active?"Скрыть":"Опубликовать"}</button></div>)}</div></div>}
 {tab==="production"&&<div className="admin-products-layout"><form className="account-panel admin-form" onSubmit={saveDay}><h2>Настроить день</h2><label className="account-label">Дата<input type="date" value={day} onChange={e=>setDay(e.target.value)} required/></label><label className="account-label">Лимит заказов/изделий<input type="number" min="0" value={limit} onChange={e=>setLimit(e.target.value)}/></label><label className="account-label">Примечание<input value={dayNote} onChange={e=>setDayNote(e.target.value)} placeholder="Например: только самовывоз"/></label><label className="auth-check"><input type="checkbox" checked={closed} onChange={e=>setClosed(e.target.checked)}/><span>Закрыть дату для заказов</span></label><button className="button button-dark" type="submit">Сохранить день</button></form><div className="account-panel"><h2>Настроенные даты</h2>{days.length===0?<p className="account-muted">Пока нет специальных ограничений.</p>:days.map(d=><div className="admin-product-row" key={d.day}><div><strong>{new Date(d.day+"T12:00:00").toLocaleDateString("ru-RU")}</strong><small>{d.is_closed?"Дата закрыта":`Лимит: ${d.daily_limit}`}{d.note? " · "+d.note:""}</small></div><button className="admin-toggle" onClick={()=>{setDay(d.day);setLimit(String(d.daily_limit));setClosed(d.is_closed);setDayNote(d.note||"");}}>Изменить</button></div>)}</div></div>}
 {tab==="settings"&&<form className="account-panel admin-form admin-settings" onSubmit={saveSettings}><h2>Информация магазина</h2><label className="account-label">Адрес самовывоза (будет показан после подтверждения)<textarea rows={2} value={pickup} onChange={e=>setPickup(e.target.value)}/></label><label className="account-label">Условия доставки<textarea rows={3} value={delivery} onChange={e=>setDelivery(e.target.value)}/></label><label className="account-label">Условия оплаты и предоплаты<textarea rows={3} value={payment} onChange={e=>setPayment(e.target.value)}/></label><button className="button button-dark" type="submit">Сохранить настройки</button></form>}
 </section></main>;
}
