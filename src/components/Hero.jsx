import { useRef } from 'react'

const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 6.4 + (i % 3) * 3) % 100}%`,
  size: 10 + (i % 4) * 5,
  delay: `${(i * 0.9) % 9}s`,
  dur: `${9 + (i % 5) * 2}s`,
}))

export default function Hero({ t, total, ongoing, completed }) {
  const ref = useRef(null)

  const move = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--px', x.toFixed(3))
    el.style.setProperty('--py', y.toFixed(3))
  }
  const leave = () => {
    ref.current.style.setProperty('--px', 0)
    ref.current.style.setProperty('--py', 0)
  }

  return (
    <section className="hero-wrap">
      <div className="hero-scene" ref={ref} onMouseMove={move} onMouseLeave={leave}>
        <div className="layer sky" />
        <div className="layer sun" />

        <div className="layer clouds far">
          <span className="cloud c1" /><span className="cloud c2" /><span className="cloud c3" />
        </div>

        <div className="layer mountains" />

        <div className="layer castle">
          <svg viewBox="0 0 220 200" aria-hidden="true">
            <path d="M10 190 H210 L195 160 H25 Z" fill="#3a1d2b" />
            <rect x="45" y="125" width="130" height="35" fill="#fff6f2" />
            <path d="M30 128 H190 L170 108 H50 Z" fill="#b3122b" />
            <rect x="70" y="82" width="80" height="26" fill="#fff6f2" />
            <path d="M58 86 H162 L142 66 H78 Z" fill="#b3122b" />
            <rect x="88" y="44" width="44" height="22" fill="#fff6f2" />
            <path d="M78 48 H142 L124 28 H96 Z" fill="#b3122b" />
            <path d="M110 28 V8 M104 14 H116" stroke="#b3122b" strokeWidth="3" fill="none" />
          </svg>
        </div>

        <div className="layer clouds near">
          <span className="cloud c4" /><span className="cloud c5" />
        </div>

        <div className="layer branch">
          <svg viewBox="0 0 420 300" aria-hidden="true">
            <path d="M420 20 C330 40 260 90 200 170 C170 210 140 240 90 290" stroke="#4a1a25" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M300 70 C270 90 250 110 235 140" stroke="#4a1a25" strokeWidth="6" fill="none" strokeLinecap="round" />
            <g fill="#ff9ec0">
              <circle cx="200" cy="165" r="20" /><circle cx="240" cy="135" r="24" /><circle cx="290" cy="90" r="22" />
              <circle cx="340" cy="55" r="26" /><circle cx="150" cy="215" r="18" /><circle cx="385" cy="30" r="20" />
              <circle cx="260" cy="170" r="16" /><circle cx="320" cy="110" r="15" />
            </g>
            <g fill="#ffd2e1">
              <circle cx="215" cy="150" r="11" /><circle cx="260" cy="118" r="13" /><circle cx="310" cy="72" r="12" />
              <circle cx="362" cy="42" r="13" /><circle cx="170" cy="200" r="10" />
            </g>
          </svg>
        </div>

        {PETALS.map((p, i) => (
          <span key={i} className="petal" style={{ left: p.left, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.dur }} />
        ))}

        <div className="hero-fade" />

        <div className="hero-copy">
          <div className="hero-kicker">桜 · SAKURA ZONE</div>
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
}v
