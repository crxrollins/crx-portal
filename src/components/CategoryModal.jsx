import { useState } from 'react'

const ICONS = ['🎯', '📅', '⛓️', '🖥️', '📣', '💰', '🔁', '🌉', '🎁', '⭐', '🚀', '🔥', '🧪', '🪙', '🎮', '📊']

export default function CategoryModal({ t, category, onSave, onDelete, onClose }) {
  const [name, setName] = useState(category?.name || '')
  const [icon, setIcon] = useState(category?.icon && ICONS.includes(category.icon) ? category.icon : ICONS[0])
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await onSave({ name: name.trim(), icon })
    setBusy(false)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{category ? t.editCategory : t.addCategory}</h3>

        <div className="field">
          <label>{t.categoryName}</label>
          <input className="input" autoFocus required value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="field">
          <label>{t.chooseIcon}</label>
          <div className="icon-grid">
            {ICONS.map((i) => (
              <button type="button" key={i} className={`icon-pick ${icon === i ? 'on' : ''}`} onClick={() => setIcon(i)}>{i}</button>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          {category && <button type="button" className="btn danger" style={{ marginRight: 'auto' }} onClick={() => onDelete(category)}>{t.delete}</button>}
          <button type="button" className="btn" onClick={onClose}>{t.cancel}</button>
          <button className="btn primary" disabled={busy}>{t.save}</button>
        </div>
      </form>
    </div>
  )
}
