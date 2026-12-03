import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const STATUSES = ['ongoing', 'paused', 'completed']

const cleanUrl = (raw) => {
  let u = (raw || '').trim()
  if (!u) return ''
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u
  return u
}

const hostOf = (raw) => {
  try { return new URL(cleanUrl(raw)).hostname.replace(/^www\./, '') } catch { return '' }
}

const rootDomain = (host) => {
  const parts = host.split('.')
  if (parts.length <= 2) return host
  const twoPartTld = ['co', 'com', 'org', 'net', 'gov', 'ac']
  const n = twoPartTld.includes(parts[parts.length - 2]) && parts[parts.length - 1].length === 2 ? 3 : 2
  return parts.slice(-n).join('.')
}

const iconUrl = (domain) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`

export default function ProjectModal({ t, project, userId, defaultStatus, onSave, onClose }) {
  const [name, setName] = useState(project?.name || '')
  const [url, setUrl] = useState(project?.url || '')
  const [details, setDetails] = useState(project?.details || '')
  const [uploadedLogo, setUploadedLogo] = useState(project?.logo_url && !project.logo_url.includes('google.com/s2/favicons') ? project.logo_url : '')
  const [autoLogo, setAutoLogo] = useState(project?.logo_url && project.logo_url.includes('google.com/s2/favicons') ? project.logo_url : '')
  const [status, setStatus] = useState(project?.status || defaultStatus || 'ongoing')
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      const host = hostOf(url)
      if (!host || !host.includes('.')) { setAutoLogo(''); return }
      setAutoLogo(iconUrl(rootDomain(host)))
    }, 500)
    return () => clearTimeout(timer)
  }, [url])

  const shownLogo = uploadedLogo || autoLogo

  const uploadLogo = async (file) => {
    if (!file) return
    setUploading(true)
    setErr('')
    const ext = file.name.split('.').pop()
    const path = `${userId}/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('logos').upload(path, file)
    if (error) setErr(error.message)
    else setUploadedLogo(supabase.storage.from('logos').getPublicUrl(path).data.publicUrl)
    setUploading(false)
  }

  const onLogoError = (e) => {
    const host = hostOf(url)
    const fallback = iconUrl(host)
    if (host && e.target.src !== fallback && autoLogo && !uploadedLogo) {
      setAutoLogo(fallback)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    onSave({ name: name.trim(), url: cleanUrl(url), details, logo_url: shownLogo || null, status })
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
          <div className="logo-row">
            {shownLogo
              ? <img src={shownLogo} alt="" className="logo big" onError={onLogoError} />
              : <div className="logo big">{name ? name.charAt(0).toUpperCase() : '?'}</div>}
            <div className="logo-side">
              <p className="card-host">{uploadedLogo ? t.logoCustom : shownLogo ? t.logoAuto : t.logoNone}</p>
              <input className="input" type="file" accept="image/*" onChange={(e) => uploadLogo(e.target.files[0])} />
              {uploading && <p className="card-host">{t.uploading}</p>}
              {uploadedLogo && (
                <button type="button" className="btn small" style={{ marginTop: 8 }} onClick={() => setUploadedLogo('')}>{t.useAutoLogo}</button>
              )}
            </div>
          </div>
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
