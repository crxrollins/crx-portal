import { useState } from 'react'
import { supabase } from '../lib/supabase'

const STATUSES = ['ongoing', 'paused', 'completed']

export default function ProjectModal({ t, project, userId, defaultStatus, onSave, onClose }) {
  const [name, setName] = useState(project?.name || '')
  const [url, setUrl] = useState(project?.url || '')
  const [details, setDetails] = useState(project?.details || '')
  const [logoUrl, setLogoUrl] = useState(project?.logo_url || '')
  const [status, setStatus] = useState(project?.status || defaultStatus || 'ongoing')
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')

  const uploadLogo = async (file) => {
    if (!file) return
    setUploading(true)
    setErr('')
    const ext = file.name.split('.').pop()
    const path = `${userId}/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('logos').upload(path, file)
    if (error) setErr(error.message)
    else setLogoUrl(supabase.storage.from('logos').getPublicUrl(path).data.publicUrl)
    setUploading(false)
  }

  const submit = (e) => {
    e.preventDefault()
    let finalUrl = url.trim()
    if (!/^https?:\/\//i.test(finalUrl)) finalUrl = 'https://' + finalUrl
    onSave({ name: name.trim(), url: finalUrl, details, logo_url: logoUrl || null, status })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{project ? t.editProject : t.addProject}</h3>

        <div className="field">
          <label>{t.projectName}</label>
          <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>{t.projectUrl}</label>
          <input className="input" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </div>

        <div className="field">
          <label>{t.status}</label>
          <div className="status-pick">
            {STATUSES.map((s) => (
              <button type="button" key={s} className={`status-opt ${s} ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>
                <i className="dot" /> {t[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>{t.projectLogo}</label>
          <input className="input" type="file" accept="image/*" onChange={(e) => uploadLogo(e.target.files[0])} />
          {uploading && <p className="card-host">{t.uploading}</p>}
          {logoUrl && <img src={logoUrl} alt="" className="logo" style={{ marginTop: 10 }} />}
        </div>
        <div className="field">
          <label>{t.details}</label>
          <textarea className="input" value={details} onChange={(e) => setDetails(e.target.value)} placeholder={t.detailsHint} />
        </div>

        {err && <p className="msg">{err}</p>}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>{t.cancel}</button>
          <button className="btn primary" disabled={uploading}>{t.save}</button>
        </div>
      </form>
    </div>
  )
}
