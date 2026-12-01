import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ProjectCard from './ProjectCard.jsx'
import ProjectModal from './ProjectModal.jsx'
import CategoryModal from './CategoryModal.jsx'

const DEFAULT_NAMES_BN = {
  'Daily Check-in': 'ডেইলি চেক-ইন',
  'On-chain': 'অন-চেইন',
  'Desk': 'ডেস্ক',
  'Social Media': 'সোশ্যাল মিডিয়া',
  'InfoFi': 'ইনফোফাই',
}

export default function Dashboard({ session, t, lang, toggleLang }) {
  const userId = session.user.id
  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [active, setActive] = useState(null)
  const [modal, setModal] = useState(null)
  const [catModal, setCatModal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    const [c, p] = await Promise.all([
      supabase.from('categories').select('*').order('position'),
      supabase.from('projects').select('*').order('position').order('created_at'),
    ])
    if (c.error) setError(c.error.message)
    if (p.error) setError(p.error.message)
    setCategories(c.data || [])
    setProjects(p.data || [])
    setActive((cur) => (c.data?.some((x) => x.id === cur) ? cur : c.data?.[0]?.id || null))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const catLabel = (c) => (lang === 'bn' && DEFAULT_NAMES_BN[c.name]) || c.name
  const countOf = (id) => projects.filter((p) => p.category_id === id).length

  const saveProject = async (values) => {
    setError('')
    const res = modal.project
      ? await supabase.from('projects').update(values).eq('id', modal.project.id)
      : await supabase.from('projects').insert({ ...values, user_id: userId, category_id: active, position: countOf(active) })
    if (res.error) { setError(res.error.message); return }
    setModal(null)
    load()
  }

  const deleteProject = async (p) => {
    if (!window.confirm(t.confirmDelete)) return
    const { error: e } = await supabase.from('projects').delete().eq('id', p.id)
    if (e) setError(e.message)
    load()
  }

  const saveCategory = async (values) => {
    setError('')
    const res = catModal.category
      ? await supabase.from('categories').update(values).eq('id', catModal.category.id)
      : await supabase.from('categories').insert({ ...values, user_id: userId, position: categories.length })
    if (res.error) { setError(res.error.message); return false }
    setCatModal(null)
    await load()
    return true
  }

  const deleteCategory = async (c) => {
    if (!window.confirm(t.confirmDeleteCategory)) return
    const { error: e } = await supabase.from('categories').delete().eq('id', c.id)
    if (e) setError(e.message)
    setCatModal(null)
    load()
  }

  const activeCat = categories.find((c) => c.id === active)
  const shown = projects.filter((p) => p.category_id === active)

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">CRX PORTAL</div>
        <div className="top-actions">
          <button className="btn small" onClick={toggleLang}>{lang === 'en' ? 'বাংলা' : 'English'}</button>
          <button className="btn small" onClick={() => supabase.auth.signOut()}>{t.logout}</button>
        </div>
      </div>

      <div className="hero">
        <h1>CRX PORTAL</h1>
        <p>{t.tagline}</p>
      </div>

      {error && (
        <div className="error-bar" onClick={() => setError('')}>
          {error} <span style={{ opacity: 0.7 }}>({t.close})</span>
        </div>
      )}

      <div className="section-title">{t.categories}</div>
      <div className="tabs">
        {categories.map((c) => (
          <button key={c.id} className={`tab ${active === c.id ? 'active' : ''}`} onClick={() => setActive(c.id)}>
            {catLabel(c)} <span className="badge">{countOf(c.id)}</span>
          </button>
        ))}
        <button className="tab add" onClick={() => setCatModal({})}>+ {t.addCategory}</button>
      </div>

      {loading ? (
        <p className="empty">{t.loading}</p>
      ) : !activeCat ? (
        <p className="empty">{t.noCategory}</p>
      ) : (
        <>
          <div className="section-head">
            <div className="section-title" style={{ margin: 0 }}>{catLabel(activeCat)}</div>
            <div className="section-buttons">
              <button className="btn small" onClick={() => setCatModal({ category: activeCat })}>{t.editCategory}</button>
              <button className="btn primary small" onClick={() => setModal({})}>+ {t.addProject}</button>
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="empty">{t.empty}</p>
          ) : (
            <div className="row-list">
              {shown.map((p, i) => (
                <ProjectCard key={p.id} project={p} t={t} index={i} onEdit={(pr) => setModal({ project: pr })} onDelete={deleteProject} />
              ))}
            </div>
          )}
        </>
      )}

      {modal && (
        <ProjectModal t={t} userId={userId} project={modal.project} onSave={saveProject} onClose={() => setModal(null)} />
      )}
      {catModal && (
        <CategoryModal t={t} category={catModal.category} onSave={saveCategory} onDelete={deleteCategory} onClose={() => setCatModal(null)} />
      )}
    </div>
  )
}
