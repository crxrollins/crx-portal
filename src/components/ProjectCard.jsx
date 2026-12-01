import { useRef, useState } from 'react'

export default function ProjectCard({ project, t, onEdit, onDelete, index }) {
  const ref = useRef(null)
  const [showDetails, setShowDetails] = useState(false)

  let host = ''
  try { host = new URL(project.url).hostname.replace('www.', '') } catch {}

  const move = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`
  }
  const leave = () => { ref.current.style.transform = '' }

  return (
    <div className="card" ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ animationDelay: `${index * 0.06}s` }}>
      <a className="card-link" href={project.url} target="_blank" rel="noopener noreferrer">
        {project.logo_url
          ? <img className="logo" src={project.logo_url} alt="" />
          : <div className="logo">{project.name.charAt(0).toUpperCase()}</div>}
        <div>
          <div className="card-name">{project.name}</div>
          <div className="card-host">{host}</div>
        </div>
      </a>

      <div className="card-actions">
        <button className="btn small" onClick={() => setShowDetails(!showDetails)}>{t.details}</button>
        <button className="btn small" onClick={() => onEdit(project)}>{t.edit}</button>
        <button className="btn small danger" onClick={() => onDelete(project)}>{t.delete}</button>
      </div>

      {showDetails && (
        <div className="details-box">
          {project.details?.trim() ? project.details : t.detailsHint}
        </div>
      )}
    </div>
  )
}
