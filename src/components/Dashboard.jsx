import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Hero from './Hero.jsx'
import CategoryCard from './CategoryCard.jsx'
import CategoryPage from './CategoryPage.jsx'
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
  const [openId, setOpenId] = useState(null)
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
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    const onPop = () => setOpenId(window.history.state?.cat || null)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openCategory = (id) => {
    window.history.pushState({ cat: id }, '')
    setOpenId(id)
    window.scrollTo(0, 0)
  }
  const goBack = () => {
    if (window.history.state?.cat) window.history.back()
    else setOpenId(null)
  }
  const goHome = () => {
    setOpenId(null)
    window.scrollTo(0, 0)
  }

  const catLabel = (c) => (lang === 'bn' && DEFAULT_NAMES_BN[c.name]) || c.name
  const projectsOf = (id) => projects.filter((p) => p.category_id === id)
  const statusOf = (p) => p.status || 'ongoing'
  const ongoingOf = (id) => projectsOf(id).filter((p) => statusOf(p) === 'ongoing').length

  const saveProject = async (values) => {
    setError('')
    const res = modal.project
      ? await supabase.from('projects').update(values).eq('id', modal.project.id)
      : await supabase.from('projects').insert({ ...values, user_id: userId, category_id: openId, position: projectsOf(openId).length })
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
    setOpenId(null)
    load()
  }

  const openCat = categories.find((c) => c.id === openId)
  const email = session.user.email || ''

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="side-logo" onClick={goHome}>
          <span className="logo-mark">C</span>
          <span className="logo-text">CRX <b>PORTAL</b></span>
        </div>

        <nav className="side-nav">
          <button className={`side-item ${!openCat ? 'active' : ''}`} onClick={goHome}>
            <span className="side-ico">◈</span> {t.navDashboard}
          </button>
          <div className="side-label">{t.categories}</div>
          {categories.map((c) => (
            <button key={c.id} className={`side-item ${openId === c.id ? 'active' : ''}`} onClick={() => openCategory(c.id)}>
              <span className="side-ico">›</span> {catLabel(c)}
              <span className="side-count">{projectsOf(c.id).length}</span>
            </button>
          ))}
          <button className="side-item add" onClick={() => setCatModal({})}>
            <span className="side-ico">+</span> {t.addCategory}
          </button>
        </nav>

        <div className="side-bottom">
          <div className="side-user">{email}</div>
          <div className="side-actions">
            <button className="btn small" onClick={toggleLang}>{lang === 'en' ? 'বাংলা' : 'English'}</button>
            <button className="btn small" onClick={() => supabase.auth.signOut()}>{t.logout}</button>
          </div>
        </div>
      </aside>

      <main className="main">
        {error && (
          <div className="error-bar" onClick={() => setError('')}>
            {error} <span style={{ opacity: 0.7 }}>({t.close})</span>
          </div>
        )}

        {loading ? (
          <p className="empty">{t.loading}</p>
        ) : openCat ? (
          <CategoryPage
            t={t}
            name={catLabel(openCat)}
            icon={openCat.icon}
            projects={projectsOf(openCat.id)}
            onBack={goBack}
            onEditCategory={() => setCatModal({ category: openCat })}
            onAddProject={(status) => setModal({ status })}
            onEditProject={(pr) => setModal({ project: pr })}
            onDeleteProject={deleteProject}
          />
        ) : (
          <>
            <Hero
              t={t}
              total={projects.length}
              ongoing={projects.filter((p) => statusOf(p) === 'ongoing').length}
              completed={projects.filter((p) => statusOf(p) === 'completed').length}
            />

            <div className="section-title">{t.chooseCategory}</div>

            <div className="cat-grid">
              {categories.map((c, i) => (
                <CategoryCard
                  key={c.id}
                  index={i}
                  name={catLabel(c)}
                  icon={c.icon}
                  count={projectsOf(c.id).length}
                  ongoing={`${ongoingOf(c.id)} ${t.ongoing}`}
                  label={t.projectsCount}
                  onOpen={() => openCategory(c.id)}
                />
              ))}
              <button className="cat-card add-card" onClick={() => setCatModal({})}>
                <div className="cat-icon">+</div>
                <div className="cat-name">{t.addCategory}</div>
              </button>
            </div>
          </>
        )}
      </main>

      {modal && (
        <ProjectModal
          t={t}
          userId={userId}
          project={modal.project}
          defaultStatus={modal.status}
          onSave={saveProject}
          onClose={() => setModal(null)}
        />
      )}
      {catModal && (
        <CategoryModal t={t} category={catModal.category} onSave={saveCategory} onDelete={deleteCategory} onClose={() => setCatModal(null)} />
      )}
    </div>
  )
}
