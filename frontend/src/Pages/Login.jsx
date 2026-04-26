// src/Pages/Login.jsx
import { useState } from 'react'
import { useAuth } from '../store/authStore'
import { Eye, EyeOff, Zap, ArrowRight, Loader } from 'lucide-react'

export default function Login({ onNavigate }) {
  const { login, register, loading, error, clearError } = useAuth()
  const [mode, setMode]         = useState('login')      // 'login' | 'register'
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [workspace, setWorkspace] = useState('')
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    clearError()
    if (mode === 'login') {
      await login(email, password)
    } else {
      await register(workspace, email, password, name)
    }
  }

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: '12px',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)',
    color: '#e2e8f8', fontSize: '14px', fontFamily: 'inherit', outline: 'none',
    transition: 'border-color .15s', boxSizing: 'border-box',
  }
  const labelStyle = { fontSize: '12px', fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6 }

  return (
    <div style={{ minHeight: '100vh', background: '#070b14', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Inter','Outfit',system-ui,sans-serif", backgroundImage: 'linear-gradient(rgba(0,255,136,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,0.018) 1px,transparent 1px)', backgroundSize: '40px 40px', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ width: 56, height: 56, borderRadius: '18px', background: 'linear-gradient(135deg,#00FF88,#00d4aa)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(0,255,136,0.3)' }}>
            <Zap size={28} style={{ color: '#060912' }} />
          </div>
          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '26px', fontWeight: 800, color: '#e2e8f8', margin: 0 }}>DKW Platform</h1>
          <p style={{ fontSize: '13.5px', color: '#7888a8', marginTop: 6 }}>
            {mode === 'login' ? 'Entre na sua conta' : 'Crie seu workspace'}
          </p>
        </div>

        {/* Card */}
        <div style={{ background: 'rgba(12,17,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '32px 28px', backdropFilter: 'blur(20px)', boxShadow: '0 24px 64px rgba(0,0,0,0.4)' }}>

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,96,96,0.1)', border: '1px solid rgba(255,96,96,0.25)', color: '#ff6060', fontSize: '13px', marginBottom: 20 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {mode === 'register' && (
              <>
                <div>
                  <label style={labelStyle}>Nome do Workspace</label>
                  <input value={workspace} onChange={e => setWorkspace(e.target.value)}
                    placeholder="Ex: Minha Empresa" required style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
                </div>
                <div>
                  <label style={labelStyle}>Seu nome</label>
                  <input value={name} onChange={e => setName(e.target.value)}
                    placeholder="Nome completo" required style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
                </div>
              </>
            )}

            <div>
              <label style={labelStyle}>E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com" required style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>

            <div>
              <label style={labelStyle}>Senha</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Mínimo 8 caracteres' : '••••••••'}
                  required minLength={mode === 'register' ? 8 : 1}
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#7888a8', cursor: 'pointer', padding: 4 }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ marginTop: 8, padding: '13px', borderRadius: '12px', border: 'none', background: loading ? 'rgba(0,255,136,0.3)' : 'linear-gradient(135deg,#00FF88,#00d4aa)', color: '#060912', fontWeight: 700, fontSize: '14.5px', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: loading ? 'none' : '0 6px 24px rgba(0,255,136,0.35)', transition: 'all .15s' }}>
              {loading
                ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Aguarde...</>
                : <>{mode === 'login' ? 'Entrar' : 'Criar Workspace'} <ArrowRight size={16} /></>
              }
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: '13px', color: '#7888a8' }}>
              {mode === 'login' ? 'Não tem conta? ' : 'Já tem conta? '}
            </span>
            <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); clearError() }}
              style={{ background: 'none', border: 'none', color: '#00FF88', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              {mode === 'login' ? 'Criar conta grátis' : 'Fazer login'}
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '11.5px', color: '#3e4a60' }}>
          DKW Platform · Dados protegidos e criptografados
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
