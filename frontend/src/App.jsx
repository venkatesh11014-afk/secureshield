import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import PasswordAnalyzer from './pages/PasswordAnalyzer'
import PhishingDetector from './pages/PhishingDetector'
import FileHashChecker from './pages/FileHashChecker'
import Dashboard from './pages/Dashboard'
import AuthPage from './pages/AuthPage'

export default function App() {
  return (
    <AuthProvider>
      <div className="scan-line" />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="password" element={<PasswordAnalyzer />} />
          <Route path="phishing" element={<PhishingDetector />} />
          <Route path="hash" element={<FileHashChecker />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="auth" element={<AuthPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
