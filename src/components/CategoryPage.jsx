import { useState } from 'react'
import ProjectCard from './ProjectCard.jsx'

const STATUSES = ['ongoing', 'paused', 'completed']

export default function CategoryPage({ t, name, icon, projects, onBack, onEditCategory, onAddProject, onEditProject, onDeleteProject }) {
  const [tab, setTab] = useState('ongoing')
  const isEmoji = icon && !/^[a-z0-9-]+$/i.test(icon)

  const countOf = (s) => projects.filter((p) => (p.status || 'ongoing') === s).length
  const shown = projects.filter((p) => (p.status || 'ongoing') === tab)

  return (
    <div className="cat-page">
      <button className="btn small back-btn" onClick={onBack}>← {t.back}</button>

      <div className="page-hero">
        <div className="cat-icon big">{isEmoji ? icon : name.charAt(0).toUpperCase()}</div>
        <div className="page-info">
          <h2 className="page-title">{name}</h2>
          <p className="page-sub">{projects.length} {t.projectsCount}</p>
        </div>
        <div className="section-buttons page-buttons">
          <button className="btn small" onClick={onEditCategory}>{t.editCategory}</button>
          <button className="btn primary small" onClick={() => onAddProject(tab)}>+ {t.addProject}</button>
        </div>
      </div>

      <div className="status-tabs">
        {STATUSES.map((s) => (
          <button key={s} className={`status-tab ${s} ${tab === s ? 'active' : ''}`} onClick={() => setTab(s)}>
            <i className="dot" /> {t[s]} <span className="badge">{countOf(s)}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="empty">{t.emptyStatus}</p>
      ) : (
        <div className="row-list">
          {shown.map((p, i) => (
            <ProjectCard key={p.id} project={p} t={t} index={i} onEdit={onEditProject} onDelete={onDeleteProject} />
          ))}
        </div>
      )}
    </div>
  )
}
