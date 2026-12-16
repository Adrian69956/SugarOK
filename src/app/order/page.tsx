"use client";
import {useCallback,useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {getSupabaseBrowserClient} from "@/lib/supabase/client";
type Order={id:string;order_number:number;status:string;requested_date:string;fulfillment:string;customer_name:string;customer_phone:string;delivery_address:string|null;customer_note:string|null;total:number;payment_instructions:string|null;};
type Item={id:string;product_name:string;quantity:number;unit_price:number;addons:any;line_total:number};
type Message={id:string;sender_id:string;message:string;created_at:string};
const labels:Record<string,string>={pending:"Ожидает подтверждения",confirmed:"Подтверждён",in_production:"В производстве",ready:"Готов к получению",completed:"Завершён",cancelled:"Отменён"};
const money=(n:number)=>new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:0}).format(Number(n)||0);
export default function OrderPage(){
 const router=useRouter();const [id,setId]=useState("");
 useEffect(()=>{setId(new URLSearchParams(window.location.search).get("id")||"")},[]);
 const [order,setOrder]=useState<Order|null>(null);const [items,setItems]=useState<Item[]>([]);const [messages,setMessages]=useState<Message[]>([]);
 const [userId,setUserId]=useState("");const [text,setText]=useState("");const [privateInfo,setPrivateInfo]=useState<any>(null);
 const [busy,setBusy]=useState(true);const [sending,setSending]=useState(false);const [error,setError]=useState("");
 const load=useCallback(async()=>{const db=getSupabaseBrowserClient();const {data:{user}}=await db.auth.getUser();if(!user){router.replace("/login");return;}setUserId(user.id);
 const [o,it,msg,priv]=await Promise.all([
 db.from("orders").select("id,order_number,status,requested_date,fulfillment,customer_name,customer_phone,delivery_address,customer_note,total,payment_instructions").eq("id",id).single(),
 db.from("order_items").select("id,product_name,quantity,unit_price,addons,line_total").eq("order_id",id),
 db.from("order_messages").select("id,sender_id,message,created_at").eq("order_id",id).order("created_at"),
 db.rpc("get_customer_order_private_details",{p_order_id:id})
 ]);
 if(o.error){setError("Заказ не найден или у вас нет доступа.");setBusy(false);return;}
 setOrder(o.data as Order);setItems((it.data||[]) as Item[]);setMessages((msg.data||[]) as Message[]);setPrivateInfo(priv.data);setBusy(false);
 },[id,router]);
 useEffect(()=>{if(id)void load()},[id,load]);
 async function send(e:React.FormEvent){e.preventDefault();if(!text.trim())return;setSending(true);setError("");const {error:e1}=await getSupabaseBrowserClient().from("order_messages").insert({order_id:id,sender_id:userId,message:text.trim()});if(e1)setError("Не удалось отправить сообщение: "+e1.message);else{setText("");await load()}setSending(false)}
 if(busy)return <main className="auth-shell"><div className="auth-card">Загружаем заказ…</div></main>;
 if(!order)return <main className="account-shell"><section className="container account-content"><p className="auth-error">{error}</p><Link href="/account">Вернуться в кабинет</Link></section></main>;
 return <main className="account-shell"><header className="container header account-header"><Link className="brand" href="/">сахар<span>ОК</span></Link><nav className="nav"><Link href="/account">Личный кабинет</Link><Link href="/catalog">Каталог</Link></nav></header><section className="container account-content"><div className="eyebrow">Личный кабинет · заказ</div><h1 className="display">Заказ №{order.order_number}.</h1><p className="order-status">{labels[order.status]||order.status}</p><div className="order-detail-grid"><section className="account-panel"><h2>Состав заказа</h2>{items.map(item=><div className="admin-product-row" key={item.id}><div><strong>{item.product_name}</strong><small>{item.quantity} × {money(item.unit_price)}{Array.isArray(item.addons)&&item.addons.length? " · "+item.addons.map((a:any)=>a.name).join(", "):""}</small></div><b>{money(item.line_total)}</b></div>)}<div className="checkout-total"><span>Итого по изделиям</span><strong>{money(order.total)}</strong></div><p className="account-muted">Дата: {new Date(order.requested_date+"T12:00:00").toLocaleDateString("ru-RU")}</p><p className="account-muted">Получение: {order.fulfillment==="pickup"?"Самовывоз":"Доставка"}</p>{order.fulfillment==="delivery"&&order.delivery_address&&<p>{order.delivery_address}</p>}{order.fulfillment==="pickup"&&privateInfo?.pickup_address&&<div className="private-address"><strong>Адрес самовывоза</strong><p>{privateInfo.pickup_address}</p></div>}{order.fulfillment==="pickup"&&!privateInfo?.pickup_address&&<p className="account-muted">Адрес самовывоза появится после подтверждения заказа.</p>}{privateInfo?.payment_instructions&&<div className="private-address"><strong>Условия оплаты</strong><p>{privateInfo.payment_instructions}</p>{privateInfo.prepayment_amount!=null&&<p>Предоплата: {money(privateInfo.prepayment_amount)}</p>}</div>}{order.customer_note&&<p className="account-muted">Ваш комментарий: {order.customer_note}</p>}</section><section className="account-panel"><h2>Переписка с кондитером</h2><div className="order-chat">{messages.length===0?<p className="account-muted">Напишите, если хотите уточнить детали заказа.</p>:messages.map(m=><article className={m.sender_id===userId?"chat-message own":"chat-message"} key={m.id}><p>{m.message}</p><small>{new Date(m.created_at).toLocaleString("ru-RU")}</small></article>)}</div><form className="admin-form" onSubmit={send}><label className="account-label">Сообщение<textarea rows={3} value={text} onChange={e=>setText(e.target.value)} maxLength={3000} placeholder="Напишите кондитеру…"/></label>{error&&<p className="auth-error">{error}</p>}<button className="button button-dark" disabled={sending||!text.trim()}>{sending?"Отправляем…":"Отправить сообщение"}</button></form></section></div><Link className="text-link" href="/account">← Назад в личный кабинет</Link></section></main>
}
