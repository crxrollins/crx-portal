import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { translations } from './lib/i18n'
import Auth from './components/Auth.jsx'
import Dashboard from './components/Dashboard.jsx'

export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  const [lang, setLang] = useState(localStorage.getItem('crx-lang') || 'en')
  const t = translations[lang]

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    localStorage.setItem('crx-lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const toggleLang = () => setLang(lang === 'en' ? 'bn' : 'en')

  return (
    <>
      <div className="orb o1" />
      <div className="orb o2" />
      <div className="orb o3" />
      <div className="stars" />
      {!ready ? (
        <div className="auth-wrap"><p>{t.loading}</p></div>
      ) : session ? (
        <Dashboard session={session} t={t} lang={lang} toggleLang={toggleLang} />
      ) : (
        <Auth t={t} lang={lang} toggleLang={toggleLang} />
      )}
    </>
  )
}
