import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutDashboard, Globe, Lock, Hash, Clock, Shield, TrendingUp, AlertTriangle, LogIn, Trash2 } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const typeConfig = {
  password: { icon: Lock, label: 'Password', color: 'cyan' },
  phishing: { icon: Globe, label: 'Phishing Scan', color: 'red' },
  hash: { icon: Hash, label: 'File Hash', color: 'green' },
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [scans, setScans] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      const [scansRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/scans`),
        axios.get(`${API_BASE}/scans/stats`),
      ])
      setScans(scansRes.data.scans || [])
      setStats(statsRes.data)
    } catch {
      setScans([])
    } finally {
      setLoading(false)
    }
  }

  const deleteScan = async (id) => {
    try {
      await axios.delete(`${API_BASE}/scans/${id}`)
      setScans(s => s.filter(sc => sc._id !== id))
    } catch {}
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center">
          <LayoutDashboard size={28} className="text-cyber-cyan" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Sign In to View Dashboard</h2>
          <p className="font-mono text-sm text-cyber-text-muted">Create an account to save and track your scan history</p>
        </div>
        <button onClick={() => navigate('/auth')} className="cyber-btn-primary flex items-center gap-2 px-8 py-3.5">
          <LogIn size={15} />
          Sign In / Register
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 font-mono text-sm text-cyber-text-muted">
          <div className="w-4 h-4 border-2 border-cyber-cyan/30 border-t-cyber-cyan rounded-full animate-spin" />
          Loading dashboard...
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center">
            <LayoutDashboard size={18} className="text-cyber-cyan" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
            <p className="font-mono text-xs text-cyber-text-muted">Welcome back, {user.username}</p>
          </div>
        </div>
        <span className="tag-safe">ACTIVE</span>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Scans', value: stats.total || 0, icon: Shield, color: 'cyan' },
            { label: 'URLs Scanned', value: stats.byType?.phishing || 0, icon: Globe, color: 'red' },
            { label: 'Passwords', value: stats.byType?.password || 0, icon: Lock, color: 'cyan' },
            { label: 'Files Hashed', value: stats.byType?.hash || 0, icon: Hash, color: 'green' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="cyber-panel p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} className={`text-cyber-${color}`} />
                <span className="font-mono text-xs text-cyber-text-muted">{label}</span>
              </div>
              <div className={`font-mono text-3xl font-bold text-cyber-${color}`}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Scan History */}
      <div className="cyber-panel">
        <div className="p-5 border-b border-cyber-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-cyber-text-muted" />
            <span className="font-mono text-xs text-cyber-text-muted uppercase tracking-widest">Scan History</span>
          </div>
          <span className="font-mono text-xs text-cyber-text-muted">{scans.length} entries</span>
        </div>

        {scans.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <TrendingUp size={28} className="text-cyber-text-muted mx-auto" />
            <p className="font-mono text-sm text-cyber-text-muted">No scans yet</p>
            <p className="font-mono text-xs text-cyber-text-muted">Start scanning to build your history</p>
            <div className="flex justify-center gap-2 mt-4">
              {['/password', '/phishing', '/hash'].map((path) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="cyber-btn-primary py-1.5 px-4 text-xs"
                >
                  {path.slice(1).charAt(0).toUpperCase() + path.slice(2)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-cyber-border">
            {scans.map((scan) => {
              const cfg = typeConfig[scan.type] || typeConfig.hash
              const Icon = cfg.icon
              return (
                <div key={scan._id} className="p-4 flex items-start gap-4 hover:bg-cyber-dark/50 transition-colors group">
                  <div className={`w-8 h-8 rounded-lg bg-cyber-${cfg.color}/10 border border-cyber-${cfg.color}/30 flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon size={14} className={`text-cyber-${cfg.color}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-cyber-text font-semibold">{cfg.label}</span>
                      {scan.result?.rating && (
                        <span className={scan.result.rating === 'STRONG' ? 'tag-safe' : scan.result.rating === 'CRITICAL' ? 'tag-danger' : 'tag-warn'}>
                          {scan.result.rating}
                        </span>
                      )}
                      {scan.result?.risk && (
                        <span className={scan.result.risk === 'HIGH' ? 'tag-danger' : scan.result.risk === 'MEDIUM' ? 'tag-warn' : 'tag-safe'}>
                          {scan.result.risk} RISK
                        </span>
                      )}
                      {scan.result?.malicious > 0 && (
                        <span className="flex items-center gap-1 tag-danger">
                          <AlertTriangle size={10} /> {scan.result.malicious} DETECTIONS
                        </span>
                      )}
                    </div>

                    <div className="font-mono text-xs text-cyber-text-muted truncate">
                      {scan.input || 'Data processed'}
                    </div>

                    {scan.result?.score !== undefined && (
                      <div className="font-mono text-xs text-cyber-cyan mt-1">
                        Score: {scan.result.score}/100 · Entropy: {scan.result.entropy} bits
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-mono text-xs text-cyber-text-muted">{formatDate(scan.createdAt)}</span>
                    <button
                      onClick={() => deleteScan(scan._id)}
                      className="text-cyber-text-muted hover:text-cyber-red transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
