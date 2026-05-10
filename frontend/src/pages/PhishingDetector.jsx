import { useState } from 'react'
import { Globe, Search, Shield, AlertTriangle, CheckCircle, XCircle, Loader, ExternalLink, Info, ChevronDown, ChevronUp } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

// Client-side heuristic checks
function runHeuristicChecks(url) {
  const checks = []
  let suspiciousScore = 0

  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`)
    const hostname = parsed.hostname
    const full = url.toLowerCase()

    // HTTPS check
    if (!url.startsWith('https://')) {
      checks.push({ id: 'https', label: 'Missing HTTPS', level: 'warn', desc: 'Site uses unencrypted HTTP connection' })
      suspiciousScore += 15
    } else {
      checks.push({ id: 'https', label: 'HTTPS Secure', level: 'safe', desc: 'Connection is encrypted' })
    }

    // IP-based URL
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      checks.push({ id: 'ip', label: 'IP Address URL', level: 'danger', desc: 'Using raw IP instead of domain name is highly suspicious' })
      suspiciousScore += 40
    }

    // Suspicious TLDs
    const dangerousTlds = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.work', '.click', '.zip']
    const tld = '.' + hostname.split('.').pop()
    if (dangerousTlds.includes(tld)) {
      checks.push({ id: 'tld', label: `Dangerous TLD: ${tld}`, level: 'danger', desc: 'This TLD is commonly used in phishing campaigns' })
      suspiciousScore += 35
    }

    // Excessive subdomains
    const subdomainCount = hostname.split('.').length - 2
    if (subdomainCount > 3) {
      checks.push({ id: 'sub', label: `Excessive Subdomains (${subdomainCount})`, level: 'warn', desc: 'Many subdomains can indicate domain spoofing' })
      suspiciousScore += 20
    }

    // Suspicious keywords in domain
    const phishKeywords = ['login', 'signin', 'verify', 'secure', 'account', 'update', 'paypal', 'amazon', 'apple', 'microsoft', 'bank', 'support', 'confirm', 'password']
    const foundKeywords = phishKeywords.filter(k => hostname.includes(k))
    if (foundKeywords.length > 0) {
      checks.push({ id: 'kw', label: `Suspicious Keywords: ${foundKeywords.join(', ')}`, level: 'warn', desc: 'Domain contains financial/auth keywords' })
      suspiciousScore += foundKeywords.length * 10
    }

    // URL encoding obfuscation
    if (/%[0-9a-f]{2}/i.test(url)) {
      checks.push({ id: 'enc', label: 'URL Encoding Detected', level: 'warn', desc: 'URL contains encoded characters that may hide the true destination' })
      suspiciousScore += 15
    }

    // Long URL
    if (url.length > 100) {
      checks.push({ id: 'len', label: 'Excessively Long URL', level: 'warn', desc: `URL length: ${url.length} chars — long URLs often obscure destination` })
      suspiciousScore += 10
    }

    // Homograph / punycode
    if (hostname.startsWith('xn--')) {
      checks.push({ id: 'idn', label: 'Internationalized Domain (IDN)', level: 'danger', desc: 'Punycode domain may visually impersonate a legitimate site' })
      suspiciousScore += 30
    }

    // Redirect pattern
    if (/redirect|url=|dest=|goto=|link=/i.test(parsed.search)) {
      checks.push({ id: 'redir', label: 'Redirect Parameter Found', level: 'warn', desc: 'URL contains open redirect patterns' })
      suspiciousScore += 20
    }

    // Double slashes after domain
    if (/https?:\/\/[^/]+\/.*\/\//.test(url)) {
      checks.push({ id: 'dslash', label: 'Double Slash Obfuscation', level: 'warn', desc: 'Double slashes in path can confuse URL parsers' })
      suspiciousScore += 15
    }

  } catch {
    checks.push({ id: 'parse', label: 'Invalid URL Format', level: 'danger', desc: 'Could not parse as a valid URL' })
    suspiciousScore = 100
  }

  const clampedScore = Math.min(100, suspiciousScore)
  return { checks, suspiciousScore: clampedScore }
}

export default function PhishingDetector() {
  const { user } = useAuth()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [vtExpanded, setVtExpanded] = useState(false)

  const handleScan = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setResult(null)

    const heuristics = runHeuristicChecks(url)

    try {
      // Call backend for VirusTotal lookup
      const res = await axios.post(`${API_BASE}/phishing/scan`, { url })
      setResult({ ...heuristics, vt: res.data, url })
    } catch (err) {
      // If backend unavailable, show heuristic results only
      setResult({ ...heuristics, vt: null, url })
      if (err.response?.status !== 404) {
        setError('VirusTotal lookup unavailable — showing heuristic analysis only')
      }
    } finally {
      setLoading(false)
    }
  }

  const overallRisk = result
    ? result.vt?.malicious > 3 ? 'HIGH'
    : result.suspiciousScore > 50 ? 'HIGH'
    : result.suspiciousScore > 25 ? 'MEDIUM'
    : 'LOW'
    : null

  const riskColor = overallRisk === 'HIGH' ? 'red' : overallRisk === 'MEDIUM' ? 'yellow' : 'green'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-cyber-red/10 border border-cyber-red/30 flex items-center justify-center">
          <Globe size={18} className="text-cyber-red" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Phishing Detector</h1>
          <p className="font-mono text-xs text-cyber-text-muted">VIRUSTOTAL API // HEURISTIC SCAN // 90+ ENGINES</p>
        </div>
      </div>

      {/* Input */}
      <div className="cyber-panel p-6 space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            placeholder="https://suspicious-site.com/login/verify"
            className="cyber-input flex-1"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            onClick={handleScan}
            disabled={loading || !url.trim()}
            className="cyber-btn-danger flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? <Loader size={14} className="animate-spin" /> : <Search size={14} />}
            {loading ? 'Scanning...' : 'Scan URL'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {['http://paypal-login.tk/verify', 'https://secure-bank-update.xyz', 'https://192.168.1.1/admin'].map((sample) => (
            <button
              key={sample}
              onClick={() => setUrl(sample)}
              className="font-mono text-xs text-cyber-text-muted hover:text-cyber-cyan border border-cyber-border hover:border-cyber-cyan/30 px-2 py-1 rounded transition-all"
            >
              {sample.length > 35 ? sample.slice(0, 35) + '…' : sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded border border-cyber-yellow/30 bg-cyber-yellow/5 font-mono text-xs text-cyber-yellow">
          <Info size={13} /> {error}
        </div>
      )}

      {result && (
        <div className="space-y-5 fade-in-up">
          {/* Risk Badge */}
          <div className={`cyber-panel p-5 border border-cyber-${riskColor}/30 flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              {overallRisk === 'LOW'
                ? <CheckCircle size={28} className="text-cyber-green" />
                : <XCircle size={28} className="text-cyber-red" />
              }
              <div>
                <div className="font-mono text-xs text-cyber-text-muted mb-0.5">OVERALL RISK</div>
                <div className={`font-display text-2xl font-bold text-cyber-${riskColor} glow-text-${riskColor}`}>
                  {overallRisk} RISK
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs text-cyber-text-muted mb-0.5">HEURISTIC SCORE</div>
              <div className={`font-mono text-3xl font-bold text-cyber-${riskColor}`}>
                {result.suspiciousScore}
                <span className="text-base text-cyber-text-muted">/100</span>
              </div>
            </div>
          </div>

          {/* Scanned URL */}
          <div className="cyber-panel p-4 flex items-center gap-3">
            <Globe size={14} className="text-cyber-text-muted flex-shrink-0" />
            <span className="font-mono text-sm text-cyber-text break-all">{result.url}</span>
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 text-cyber-text-muted hover:text-cyber-cyan">
              <ExternalLink size={13} />
            </a>
          </div>

          {/* Heuristic Checks */}
          <div className="cyber-panel p-5 space-y-3">
            <h3 className="font-mono text-xs text-cyber-text-muted uppercase tracking-widest">Heuristic Analysis</h3>
            {result.checks.map((check) => (
              <div key={check.id} className="flex items-start gap-3 py-2 border-b border-cyber-border last:border-0">
                <div className="mt-0.5">
                  {check.level === 'safe' && <CheckCircle size={14} className="text-cyber-green" />}
                  {check.level === 'warn' && <AlertTriangle size={14} className="text-cyber-yellow" />}
                  {check.level === 'danger' && <XCircle size={14} className="text-cyber-red" />}
                </div>
                <div className="flex-1">
                  <div className={`font-mono text-sm ${
                    check.level === 'safe' ? 'text-cyber-green' :
                    check.level === 'warn' ? 'text-cyber-yellow' : 'text-cyber-red'
                  }`}>{check.label}</div>
                  <div className="font-mono text-xs text-cyber-text-muted mt-0.5">{check.desc}</div>
                </div>
                <span className={`flex-shrink-0 ${
                  check.level === 'safe' ? 'tag-safe' :
                  check.level === 'warn' ? 'tag-warn' : 'tag-danger'
                }`}>
                  {check.level.toUpperCase()}
                </span>
              </div>
            ))}
          </div>

          {/* VirusTotal Results */}
          {result.vt && (
            <div className="cyber-panel border border-cyber-red/20">
              <button
                onClick={() => setVtExpanded(!vtExpanded)}
                className="w-full p-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Shield size={15} className="text-cyber-red" />
                  <span className="font-mono text-sm font-semibold text-white">VirusTotal Report</span>
                  {result.vt.malicious > 0 && (
                    <span className="tag-danger">{result.vt.malicious} DETECTIONS</span>
                  )}
                  {result.vt.malicious === 0 && (
                    <span className="tag-safe">CLEAN</span>
                  )}
                </div>
                {vtExpanded ? <ChevronUp size={15} className="text-cyber-text-muted" /> : <ChevronDown size={15} className="text-cyber-text-muted" />}
              </button>

              {vtExpanded && (
                <div className="px-5 pb-5 space-y-4 border-t border-cyber-border">
                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-3 mt-4">
                    {[
                      { label: 'Malicious', value: result.vt.malicious, color: 'red' },
                      { label: 'Suspicious', value: result.vt.suspicious, color: 'yellow' },
                      { label: 'Harmless', value: result.vt.harmless, color: 'green' },
                      { label: 'Undetected', value: result.vt.undetected, color: 'cyan' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center bg-cyber-dark rounded p-3 border border-cyber-border">
                        <div className={`font-mono text-2xl font-bold text-cyber-${color}`}>{value}</div>
                        <div className="font-mono text-xs text-cyber-text-muted mt-1">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Individual engine results (first 10 malicious) */}
                  {result.vt.engines && result.vt.engines.length > 0 && (
                    <div className="space-y-1">
                      <div className="font-mono text-xs text-cyber-text-muted mb-2">DETECTION ENGINES</div>
                      {result.vt.engines.slice(0, 10).map((eng) => (
                        <div key={eng.engine} className="flex items-center justify-between py-1.5 border-b border-cyber-border/50 last:border-0">
                          <span className="font-mono text-xs text-cyber-text">{eng.engine}</span>
                          <span className={eng.category === 'malicious' ? 'tag-danger' : eng.category === 'suspicious' ? 'tag-warn' : 'tag-safe'}>
                            {eng.result || eng.category}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
