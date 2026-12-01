import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ProjectCard from './ProjectCard.jsx'
import ProjectModal from './ProjectModal.jsx'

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
  const [modal, setModal] = useState(null) // null | { project?: obj }
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const [c, p] = await Promise.all([
      supabase.from('categories').select('*').order('position'),
      supabase.from('projects').select('*').order('position').order('created_at'),
    ])
    setCategories(c.data || [])
    setProjects(p.data || [])
    setActive((cur) => cur || c.data?.[0]?.id || null)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const catLabel = (c) => (lang === 'bn' && DEFAULT_NAMES_BN[c.name]) || c.name

  const saveProject = async (values) => {
    if (modal.project) {
      await supabase.from('projects').update(values).eq('id', modal.project.id)
    } else {
      const count = projects.filter((p) => p.category_id === active).length
      await supabase.from('projects').insert({ ...values, category_id: active, position: count })
    }
    setModal(null)
    load()
  }

  const deleteProject = async (p) => {
    if (!window.confirm(t.confirmDelete)) return
    await supabase.from('projects').delete().eq('id', p.id)
    load()
  }

  const addCategory = async () => {
    const name = window.prompt(t.categoryName)
    if (!name?.trim()) return
    await supabase.from('categories').insert({ name: name.trim(), position: categories.length })
    load()
  }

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

      <div className="tabs">
        {categories.map((c) => (
          <button key={c.id} className={`tab ${active === c.id ? 'active' : ''}`} onClick={() => setActive(c.id)}>
            {catLabel(c)}
          </button>
        ))}
        <button className="tab" onClick={addCategory}>+ {t.addCategory}</button>
      </div>

      {loading ? (
        <p className="empty">{t.loading}</p>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <button className="btn primary" onClick={() => setModal({})} disabled={!active}>+ {t.addProject}</button>
          </div>

          {shown.length === 0 ? (
            <p className="empty">{t.empty}</p>
          ) : (
            <div className="grid">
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
    </div>
  )
}
