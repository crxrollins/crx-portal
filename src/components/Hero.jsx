export default function Hero({ t, total, ongoing, completed }) {
  return (
    <section className="hero-wrap">
      <div className="hero-head">
        <div className="hero-kanji">門</div>
        <div>
          <div className="hero-kicker">{t.heroKicker}</div>
          <h1 className="hero-title">CRX <span>PORTAL</span></h1>
          <p className="hero-tag">{t.heroTag}</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">{t.statTotal}</div>
          <div className="stat-num">{total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.statOngoing}</div>
          <div className="stat-num green">{ongoing}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.statCompleted}</div>
          <div className="stat-num red">{completed}</div>
        </div>
      </div>
    </section>
  )
}
