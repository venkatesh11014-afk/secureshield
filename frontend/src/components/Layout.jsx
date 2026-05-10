import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Shield, Lock, Globe, Hash, LayoutDashboard, LogOut, User, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/password', label: 'Password', icon: Lock, shortLabel: 'PWD' },
  { to: '/phishing', label: 'Phishing', icon: Globe, shortLabel: 'URL' },
  { to: '/hash', label: 'File Hash', icon: Hash, shortLabel: 'HASH' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, shortLabel: 'DASH' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  useEffect(() => {
    const canvas = document.getElementById('matrix-bg')
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const drops = Array(Math.floor(window.innerWidth / 15)).fill(1)

    const interval = setInterval(() => {
      ctx.fillStyle = 'rgba(0,0,0,0.03)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      drops.forEach((y, i) => {
        const isBright = Math.random() > 0.7

        ctx.fillStyle = isBright ? '#ffffff' : '#00d4ff'
        ctx.font = 'bold 15px Courier New'
        ctx.fillText(Math.random() > 0.5 ? '1' : '0', i * 15, y * 15)

        ctx.fillStyle = '#0cb1e9ff'
        ctx.font = '13px Courier New'
        if (y > 2) ctx.fillText(Math.random() > 0.5 ? '1' : '0', i * 15, (y - 2) * 15)

        if (y * 15 > canvas.height && Math.random() > 0.975) drops[i] = 0
        drops[i]++
      })
    }, 90)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen grid-bg" style={{ position: 'relative' }}>
      <canvas id="matrix-bg" style={{ position: 'fixed', top: 0, left: 0, zIndex: 0, opacity: 0.35, pointerEvents: 'none' }} />
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-cyber-border bg-cyber-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <Shield size={22} className="text-cyber-cyan" />
              <div className="absolute inset-0 blur-sm bg-cyber-cyan/30 rounded-full group-hover:bg-cyber-cyan/50 transition-all" />
            </div>
            <span className="font-mono font-bold text-base text-white tracking-tight">
              SECURE<span className="text-cyber-cyan">SHIELD</span>
            </span>
          </NavLink>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs transition-all ${isActive
                    ? 'text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/30'
                    : 'text-cyber-text-dim hover:text-cyber-text hover:bg-cyber-panel'
                  }`
                }
              >
                <Icon size={13} />
                {label}
              </NavLink>
            ))}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded border border-cyber-border bg-cyber-panel">
                  <div className="w-5 h-5 rounded-full bg-cyber-cyan/20 border border-cyber-cyan/40 flex items-center justify-center">
                    <User size={10} className="text-cyber-cyan" />
                  </div>
                  <span className="font-mono text-xs text-cyber-text">{user.username}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1 px-3 py-1.5 rounded font-mono text-xs text-cyber-text-dim hover:text-cyber-red transition-colors"
                >
                  <LogOut size={13} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="cyber-btn-primary py-1.5 px-4 text-xs"
              >
                Sign In
              </button>
            )}
            <button
              className="md:hidden p-1.5 text-cyber-text-dim"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-cyber-border bg-cyber-dark px-4 py-3 flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded font-mono text-sm transition-all ${isActive ? 'text-cyber-cyan bg-cyber-cyan/10' : 'text-cyber-text-dim'
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-cyber-border mt-16 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <span className="font-mono text-xs text-cyber-text-muted">
            SECURESHIELD v1.0.0 // CYBER SECURITY SUITE
          </span>
          <span className="font-mono text-xs text-cyber-text-muted">
            ALL SCANS ARE ANONYMOUS AND ENCRYPTED
          </span>
        </div>
      </footer>
    </div>
  )
}
