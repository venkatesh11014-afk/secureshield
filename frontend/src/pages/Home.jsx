import { useNavigate } from 'react-router-dom'
import { Shield, Lock, Globe, Hash, ArrowRight, Zap, Eye, Database } from 'lucide-react'

const tools = [
  {
    icon: Lock,
    label: 'Password Analyzer',
    desc: 'Score strength, estimate crack time, compute entropy, and generate cryptographically secure passwords.',
    path: '/password',
    color: 'cyan',
    tag: 'ENTROPY ANALYSIS',
  },
  {
    icon: Globe,
    label: 'Phishing Detector',
    desc: 'Real-time VirusTotal API lookups + heuristic scanning for suspicious domains, TLDs, and obfuscation patterns.',
    path: '/phishing',
    color: 'red',
    tag: 'VIRUSTOTAL POWERED',
  },
  {
    icon: Hash,
    label: 'File Hash Checker',
    desc: 'Compute MD5, SHA-1, and SHA-256 hashes using native browser crypto. Verify downloaded file integrity.',
    path: '/hash',
    color: 'green',
    tag: 'BROWSER CRYPTO',
  },
]

const stats = [
  { icon: Zap, value: '< 2s', label: 'Scan Time' },
  { icon: Eye, value: '90+', label: 'VirusTotal Engines' },
  { icon: Database, value: '256-bit', label: 'Hash Strength' },
  { icon: Shield, value: '100%', label: 'Client-Side Hash' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="pt-8 pb-4 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyber-cyan/30 bg-cyber-cyan/5 font-mono text-xs text-cyber-cyan">
          <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan animate-pulse" />
          SYSTEM ONLINE // ALL MODULES ACTIVE
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight">
          <span className="text-white">Your Personal</span>
          <br />
          <span className="text-cyber-cyan glow-text-cyan">Cyber Security</span>
          <br />
          <span className="text-white">Command Center</span>
        </h1>

        <p className="max-w-xl mx-auto text-cyber-text-dim text-lg leading-relaxed">
          Professional-grade security tools running directly in your browser.
          Zero data stored. Zero tracking. Pure security intelligence.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => navigate('/phishing')}
            className="cyber-btn-primary flex items-center gap-2 px-8 py-3.5"
          >
            <Shield size={16} />
            Start Scanning
            <ArrowRight size={14} />
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2 px-8 py-3.5 rounded font-mono text-sm text-cyber-text-dim border border-cyber-border hover:border-cyber-text-dim transition-colors"
          >
            Create Account
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="cyber-panel p-5 text-center">
            <Icon size={18} className="text-cyber-cyan mx-auto mb-2" />
            <div className="font-mono text-2xl font-bold text-white mb-1">{value}</div>
            <div className="font-mono text-xs text-cyber-text-muted uppercase tracking-widest">{label}</div>
          </div>
        ))}
      </section>

      {/* Tools Grid */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <span className="font-mono text-xs text-cyber-cyan tracking-widest">// MODULES</span>
          <div className="flex-1 h-px bg-gradient-to-r from-cyber-cyan/30 to-transparent" />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {tools.map(({ icon: Icon, label, desc, path, color, tag }) => {
            const colorMap = {
              cyan: { text: 'text-cyber-cyan', border: 'border-cyber-cyan/20', bg: 'bg-cyber-cyan/5', hover: 'hover:border-cyber-cyan/40' },
              red: { text: 'text-cyber-red', border: 'border-cyber-red/20', bg: 'bg-cyber-red/5', hover: 'hover:border-cyber-red/40' },
              green: { text: 'text-cyber-green', border: 'border-cyber-green/20', bg: 'bg-cyber-green/5', hover: 'hover:border-cyber-green/40' },
            }
            const c = colorMap[color]

            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`cyber-panel p-6 text-left group border ${c.border} ${c.hover} transition-all hover:-translate-y-1`}
              >
                <div className={`w-10 h-10 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center mb-4`}>
                  <Icon size={20} className={c.text} />
                </div>

                <div className={`font-mono text-xs ${c.text} mb-3`}>{tag}</div>

                <h3 className="font-display text-lg font-semibold text-white mb-2">{label}</h3>
                <p className="text-sm text-cyber-text-dim leading-relaxed">{desc}</p>

                <div className={`mt-4 flex items-center gap-1 font-mono text-xs ${c.text} opacity-0 group-hover:opacity-100 transition-opacity`}>
                  Launch Module <ArrowRight size={12} />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="cyber-panel p-8 md:p-12 text-center border border-cyber-cyan/20">
        <div className="max-w-lg mx-auto space-y-4">
          <h2 className="font-display text-3xl font-bold text-white">Save Your Scan History</h2>
          <p className="text-cyber-text-dim">Create a free account to track past scans, monitor threats, and get personalized security insights.</p>
          <button
            onClick={() => navigate('/auth')}
            className="cyber-btn-primary px-8 py-3.5"
          >
            Create Free Account
          </button>
        </div>
      </section>
    </div>
  )
}
