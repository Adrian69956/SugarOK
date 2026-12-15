import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="auth-shell">
      <div className="auth-topline">Авторская кондитерская · Новосибирск</div>
      <div className="auth-brand-wrap"><Link className="brand" href="/">сахар<span>ОК</span></Link></div>
      <article className="auth-card legal-card">
        <div className="eyebrow">Документы сахарОК</div>
        <h1 className="display">Условия использования</h1>
        <p className="auth-lead">Черновик. Перед открытием регистрации владелец должен утвердить правила использования сайта, порядок создания аккаунта, оформления и согласования заказов, доставки, оплаты, отмены и возврата.</p>
        <p>Регистрация на сайте предназначена для создания личного кабинета покупателя и доступа к истории заказов.</p>
        <p className="auth-error">Этот черновик не является окончательным пользовательским соглашением.</p>
        <Link className="auth-back" href="/register">← Вернуться к регистрации</Link>
      </article>
    </main>
  );
}
