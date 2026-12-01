import { useState } from 'react'

export default function ProjectCard({ project, t, onEdit, onDelete, index }) {
  const [showDetails, setShowDetails] = useState(false)

  let host = ''
  try { host = new URL(project.url).hostname.replace('www.', '') } catch {}

  return (
    <div className="row-card" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="row-main">
        <div className="row-num">{String(index + 1).padStart(2, '0')}</div>

        <a className="row-link" href={project.url} target="_blank" rel="noopener noreferrer">
          {project.logo_url
            ? <img className="logo big" src={project.logo_url} alt="" />
            : <div className="logo big">{project.name.charAt(0).toUpperCase()}</div>}
          <div className="row-text">
            <div className="card-name">{project.name}</div>
            <div className="card-host">{host}</div>
          </div>
        </a>

        <div className="row-actions">
          <a className="btn small primary" href={project.url} target="_blank" rel="noopener noreferrer">{t.open} ↗</a>
          <button className="btn small" onClick={() => setShowDetails(!showDetails)}>{t.details}</button>
          <button className="btn small" onClick={() => onEdit(project)}>{t.edit}</button>
          <button className="btn small danger" onClick={() => onDelete(project)}>{t.delete}</button>
        </div>
      </div>

      {showDetails && (
        <div className="details-box">
          {project.details?.trim() ? project.details : t.detailsHint}
        </div>
      )}
    </div>
  )
}
