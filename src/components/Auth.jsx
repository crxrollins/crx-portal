import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Auth({ t, lang, toggleLang }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const fn = mode === 'login'
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password })
    const { error, data } = await fn
    if (error) setMsg(error.message)
    else if (mode === 'signup' && !data.session) setMsg('Check your email to confirm your account.')
    setBusy(false)
  }

  const google = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) setMsg(error.message)
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="hero" style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '2.2rem' }}>CRX</h1>
          <p>{t.tagline}</p>
        </div>

        <button className="btn full" onClick={google}>{t.google}</button>
        <div className="divider">{t.or}</div>

        <form onSubmit={submit}>
          <div className="field">
            <label>{t.email}</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>{t.password}</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn primary full" disabled={busy}>
            {mode === 'login' ? t.login : t.signup}
          </button>
        </form>

        {msg && <p className="msg">{msg}</p>}

        <button className="link-btn" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? t.noAccount : t.haveAccount}
        </button>
        <button className="link-btn" onClick={toggleLang}>
          {lang === 'en' ? 'বাংলা' : 'English'}
        </button>
      </div>
    </div>
  )
}
