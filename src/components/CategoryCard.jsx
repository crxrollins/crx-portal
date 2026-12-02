import { useRef } from 'react'

const THEMES = [
  { cls: 'sakura', scene: '🌸', bits: ['🌸', '🌸', '🌸', '🌸', '🌸'] },
  { cls: 'night', scene: '🌙', bits: ['✦', '✧', '✦', '✧', '✦'] },
  { cls: 'storm', scene: '⚡', bits: ['⚡', '✦', '⚡', '✧', '⚡'] },
  { cls: 'ocean', scene: '🌊', bits: ['○', '◌', '○', '◌', '○'] },
  { cls: 'flame', scene: '🔥', bits: ['✦', '✺', '✦', '✺', '✦'] },
  { cls: 'sky', scene: '☁️', bits: ['☁', '✦', '☁', '✧', '☁'] },
]

export default function CategoryCard({ name, icon, count, ongoing, label, index, onOpen }) {
  const ref = useRef(null)
  const theme = THEMES[index % THEMES.length]
  const isEmoji = icon && !/^[a-z0-9-]+$/i.test(icon)

  const move = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateZ(14px)`
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const leave = () => { ref.current.style.transform = '' }

  return (
    <button
      className={`cat-card ${theme.cls}`}
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      onClick={onOpen}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="cat-scene">{theme.scene}</div>
      {theme.bits.map((b, i) => (
        <span key={i} className="bit" style={{ left: `${10 + i * 19}%`, animationDelay: `${i * 1.3}s`, animationDuration: `${6 + (i % 3) * 2}s` }}>{b}</span>
      ))}
      <div className="cat-glow" />
      <div className="cat-index">{String(index + 1).padStart(2, '0')}</div>
      <div className="cat-icon">{isEmoji ? icon : name.charAt(0).toUpperCase()}</div>
      <div className="cat-name">{name}</div>
      <div className="cat-stats">
        <span><b>{count}</b> {label}</span>
        <span className="live"><i /> {ongoing}</span>
      </div>
      <div className="cat-arrow">→</div>
    </button>
  )
}
