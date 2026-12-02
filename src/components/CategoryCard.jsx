import { useRef } from 'react'

const KANJI = ['日', '鎖', '机', '縁', '情', '星', '刃', '炎']

export default function CategoryCard({ name, icon, count, ongoing, label, index, onOpen }) {
  const ref = useRef(null)
  const isEmoji = icon && !/^[a-z0-9-]+$/i.test(icon)

  const move = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const leave = () => { ref.current.style.transform = '' }

  return (
    <button
      className="cat-card"
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      onClick={onOpen}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <div className="cat-shine" />
      <div className="cat-kanji">{KANJI[index % KANJI.length]}</div>
      <div className="cat-top">
        <div className="cat-icon">{isEmoji ? icon : name.charAt(0).toUpperCase()}</div>
        <div className="cat-index">{String(index + 1).padStart(2, '0')}</div>
      </div>
      <div className="cat-bottom">
        <div className="cat-name">{name}</div>
        <div className="cat-stats">
          <span><b>{count}</b> {label}</span>
          <span className="live"><i /> {ongoing}</span>
        </div>
      </div>
      <div className="cat-arrow">→</div>
    </button>
  )
}
