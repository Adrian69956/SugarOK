import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <article className="auth-card legal-card">
        <div className="eyebrow">Документы сахарОК</div>
        <h1 className="display">Политика конфиденциальности</h1>
        <p className="auth-lead">Черновик. Перед открытием регистрации владелец должен дополнить и утвердить документ: указать оператора персональных данных, его контакты, цели и сроки обработки, порядок реализации прав пользователей и сведения о передаче данных подрядчикам.</p>
        <p>Сайт планирует обрабатывать имя, адрес электронной почты, номер телефона, данные заказов и адреса доставки для регистрации покупателей, связи по заказам и работы личного кабинета.</p>
        <p>Согласие на рекламные сообщения запрашивается отдельно и не является условием регистрации.</p>
        <p className="auth-error">Этот черновик не является готовой юридической политикой и не должен использоваться как окончательный документ.</p>
        <Link className="auth-back" href="/register">← Вернуться к регистрации</Link>
      </article>
    </main>
  );
}
