import { useState, useCallback } from 'react'
import { Lock, Eye, EyeOff, RefreshCw, Copy, Check, ChevronRight, AlertTriangle, Zap } from 'lucide-react'
import { analyzePassword, generatePassword } from '../utils/passwordUtils'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'
const mono = { fontFamily: "'JetBrains Mono',monospace" }
const display = { fontFamily: "'Space Grotesk',sans-serif" }

const GlowLine = ({ color = '#00d4ff' }) => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${color}55,transparent)` }} />
)

export default function PasswordAnalyzer() {
  const { user } = useAuth()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState(false)
  const [genLength, setGenLength] = useState(20)
  const [genOptions, setGenOptions] = useState({ uppercase: true, lowercase: true, digits: true, symbols: true })
  const [saved, setSaved] = useState(false)

  const result = analyzePassword(password)

  const handleGenerate = () => { const p = generatePassword(genLength, genOptions); setPassword(p); setShowPassword(true) }
  const handleCopy = async () => { await navigator.clipboard.writeText(password); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const saveToHistory = useCallback(async () => {
    if (!user || !result) return
    try { await axios.post(`${API_BASE}/scans`, { type: 'password', input: '***REDACTED***', result: { score: result.score, rating: result.rating, entropy: result.entropy } }); setSaved(true); setTimeout(() => setSaved(false), 2500) } catch { }
  }, [user, result])

  const scoreColor = !result ? '#1a3a50' : result.score >= 80 ? '#00ff88' : result.score >= 60 ? '#00d4ff' : result.score >= 40 ? '#ffcc00' : '#ff3355'
  const circ = 2 * Math.PI * 52
  const offset = circ - (circ * (result?.score || 0)) / 100

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,rgba(0,212,255,0.07),rgba(0,212,255,0.02))', border: '1px solid rgba(0,212,255,0.18)', borderRadius: 12, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(0,212,255,0.15)', flexShrink: 0 }}>
          <Lock size={20} color="#00d4ff" />
        </div>
        <div>
          <h1 style={{ ...display, fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Password Analyzer</h1>
          <p style={{ ...mono, fontSize: 10, color: '#00d4ff77', margin: '3px 0 0', letterSpacing: 2 }}>ENTROPY // CRACK TIME // CHARSET ANALYSIS</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          {['ENTROPY', 'STRENGTH', 'GENERATOR'].map(t => (
            <span key={t} style={{ ...mono, fontSize: 9, padding: '3px 8px', borderRadius: 4, background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.18)', color: '#00d4ff77', letterSpacing: 1 }}>{t}</span>
          ))}
        </div>
      </div>

      {/* Input Panel */}
      <div style={{ background: 'linear-gradient(135deg,#0a1520,#060d14)', border: '1px solid #0d2035', borderRadius: 12, padding: 20, position: 'relative', overflow: 'hidden' }}>
        <GlowLine />
        <div style={{ ...mono, fontSize: 10, color: '#2a4055', letterSpacing: 2, marginBottom: 10 }}>// ENTER PASSWORD</div>
        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Type or paste a password..."
            autoComplete="off" spellCheck={false}
            style={{ width: '100%', boxSizing: 'border-box', background: '#020408', border: `1px solid ${password ? 'rgba(0,212,255,0.35)' : '#0d2035'}`, borderRadius: 8, padding: '14px 90px 14px 16px', ...mono, fontSize: 15, color: '#c8e0f0', outline: 'none', transition: 'all 0.25s' }}
          />
          <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: 12 }}>
            {password && <button onClick={handleCopy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#00ff88' : '#4a6880', padding: 0, display: 'flex' }}>{copied ? <Check size={16} /> : <Copy size={16} />}</button>}
            <button onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a6880', padding: 0, display: 'flex' }}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>

        {password && (
          <>
            <div style={{ marginTop: 12, padding: '10px 14px', background: '#020408', borderRadius: 6, border: '1px solid #0d2035', ...mono, fontSize: 14, display: 'flex', flexWrap: 'wrap', gap: 1, lineHeight: 1.9 }}>
              {password.split('').map((char, i) => (
                <span key={i} style={{ color: /[A-Z]/.test(char) ? '#00d4ff' : /[0-9]/.test(char) ? '#ffcc00' : /[^a-zA-Z0-9]/.test(char) ? '#ff3355' : '#c8e0f0' }}>{char}</span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              {[['#c8e0f0', 'a–z'], ['#00d4ff', 'A–Z'], ['#ffcc00', '0–9'], ['#ff3355', '!@#']].map(([c, l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 7, height: 7, borderRadius: 2, background: c }} />
                  <span style={{ ...mono, fontSize: 10, color: '#2a4055' }}>{l}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Results */}
      {result && (
        <div style={{ display: 'grid', gridTemplateColumns: '190px 1fr', gap: 16 }}>
          {/* Score Ring */}
          <div style={{ background: `${scoreColor}09`, border: `1px solid ${scoreColor}28`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', width: 130, height: 130 }}>
              <svg width="130" height="130" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#0d2035" strokeWidth="9" />
                <circle cx="60" cy="60" r="52" fill="none" stroke={scoreColor} strokeWidth="9" strokeLinecap="round"
                  strokeDasharray={circ} strokeDashoffset={offset}
                  style={{ transform: 'rotate(-90deg)', transformOrigin: '60px 60px', transition: 'stroke-dashoffset 0.5s ease', filter: `drop-shadow(0 0 8px ${scoreColor})` }} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ ...mono, fontSize: 34, fontWeight: 700, color: scoreColor, lineHeight: 1, textShadow: `0 0 20px ${scoreColor}` }}>{result.score}</span>
                <span style={{ ...mono, fontSize: 11, color: '#2a4055' }}>/ 100</span>
              </div>
            </div>
            <div style={{ ...mono, fontSize: 13, fontWeight: 700, color: scoreColor, letterSpacing: 2, textShadow: `0 0 10px ${scoreColor}88` }}>{result.rating}</div>
            {user && (
              <button onClick={saveToHistory} style={{ ...mono, fontSize: 10, color: saved ? '#00ff88' : '#2a4055', background: 'none', border: `1px solid ${saved ? '#00ff8833' : '#0d2035'}`, borderRadius: 4, padding: '4px 10px', cursor: 'pointer' }}>
                {saved ? '✓ Saved!' : 'Save to history'}
              </button>
            )}
          </div>

          {/* Stats */}
          <div style={{ background: 'linear-gradient(135deg,#0a1520,#060d14)', border: '1px solid #0d2035', borderRadius: 12, padding: 20, position: 'relative', overflow: 'hidden' }}>
            <GlowLine />
            <div style={{ ...mono, fontSize: 10, color: '#2a4055', letterSpacing: 2, marginBottom: 14 }}>// ANALYSIS RESULTS</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              {[
                { label: 'Entropy', value: `${result.entropy} bits`, color: '#00d4ff' },
                { label: 'Crack Time', value: result.crackTime, color: result.score >= 60 ? '#00ff88' : '#ff3355' },
                { label: 'Length', value: `${result.length} chars`, color: '#00d4ff' },
                { label: 'Charset Size', value: `${result.charsetSize} chars`, color: '#00d4ff' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ background: '#020408', borderRadius: 8, border: `1px solid ${color}18`, padding: '11px 13px' }}>
                  <div style={{ ...mono, fontSize: 10, color: '#2a4055', marginBottom: 4 }}>{label}</div>
                  <div style={{ ...mono, fontSize: 13, fontWeight: 700, color, wordBreak: 'break-word' }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {[['a-z Lowercase', result.charsets.hasLower], ['A-Z Uppercase', result.charsets.hasUpper], ['0-9 Digits', result.charsets.hasDigit], ['!@# Symbols', result.charsets.hasSymbol]].map(([label, active]) => (
                <span key={label} style={{ ...mono, fontSize: 10, padding: '3px 9px', borderRadius: 4, background: active ? 'rgba(0,255,136,0.08)' : 'rgba(255,51,85,0.08)', border: `1px solid ${active ? 'rgba(0,255,136,0.3)' : 'rgba(255,51,85,0.3)'}`, color: active ? '#00ff88' : '#ff3355' }}>
                  {active ? '✓' : '✗'} {label}
                </span>
              ))}
            </div>

            {result.issues.map(issue => (
              <div key={issue} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                <AlertTriangle size={11} color="#ff3355" />
                <span style={{ ...mono, fontSize: 11, color: '#ff3355' }}>{issue}</span>
              </div>
            ))}
            {result.suggestions.slice(0, 3).map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <ChevronRight size={11} color="#00d4ff" />
                <span style={{ ...mono, fontSize: 11, color: '#4a6880' }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Generator */}
      <div style={{ background: 'linear-gradient(135deg,rgba(0,212,255,0.05),rgba(0,212,255,0.02))', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 12, padding: 20, position: 'relative', overflow: 'hidden' }}>
        <GlowLine color="#00d4ff" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
          <Zap size={16} color="#00d4ff" />
          <span style={{ ...mono, fontSize: 11, fontWeight: 700, color: '#00d4ff', letterSpacing: 1 }}>CRYPTOGRAPHIC PASSWORD GENERATOR</span>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ ...mono, fontSize: 11, color: '#4a6880' }}>Length</span>
            <span style={{ ...mono, fontSize: 11, color: '#00d4ff' }}>{genLength} characters</span>
          </div>
          <input type="range" min="8" max="64" value={genLength} onChange={e => setGenLength(+e.target.value)} style={{ width: '100%', accentColor: '#00d4ff' }} />
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
          {[['uppercase', 'A-Z'], ['lowercase', 'a-z'], ['digits', '0-9'], ['symbols', '!@#']].map(([key, label]) => (
            <button key={key} onClick={() => setGenOptions(o => ({ ...o, [key]: !o[key] }))}
              style={{ ...mono, fontSize: 11, padding: '6px 14px', borderRadius: 6, cursor: 'pointer', background: genOptions[key] ? 'rgba(0,212,255,0.12)' : 'transparent', border: `1px solid ${genOptions[key] ? 'rgba(0,212,255,0.45)' : '#0d2035'}`, color: genOptions[key] ? '#00d4ff' : '#4a6880', transition: 'all 0.15s' }}>
              {label}
            </button>
          ))}
        </div>

        <button onClick={handleGenerate} style={{ display: 'flex', alignItems: 'center', gap: 8, ...mono, fontSize: 12, fontWeight: 700, padding: '11px 22px', borderRadius: 8, cursor: 'pointer', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.4)', color: '#00d4ff', boxShadow: '0 0 18px rgba(0,212,255,0.1)' }}>
          <RefreshCw size={14} /> Generate Secure Password
        </button>
      </div>
    </div>
  )
}