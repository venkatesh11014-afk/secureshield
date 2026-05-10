import { useState, useRef, useCallback } from 'react'
import { Hash, Upload, Check, X, Copy, FileText, AlertTriangle, Shield, Loader } from 'lucide-react'

async function computeHash(buffer, algorithm) {
  const hashBuffer = await crypto.subtle.digest(algorithm, buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

export default function FileHashChecker() {
  const [file, setFile] = useState(null)
  const [hashes, setHashes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [verifyHash, setVerifyHash] = useState('')
  const [copied, setCopied] = useState({})
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  const processFile = useCallback(async (f) => {
    setFile(f)
    setHashes(null)
    setLoading(true)
    setProgress(0)

    try {
      const buffer = await f.arrayBuffer()
      setProgress(30)
      const [md5Hash, sha1Hash, sha256Hash] = await Promise.all([
        // MD5 via SubtleCrypto is not supported — use a simple implementation
        computeMD5(buffer),
        computeHash(buffer, 'SHA-1'),
        computeHash(buffer, 'SHA-256'),
      ])
      setProgress(100)
      setHashes({ md5: md5Hash, sha1: sha1Hash, sha256: sha256Hash })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) processFile(f)
  }, [processFile])

  const onFileChange = (e) => {
    const f = e.target.files[0]
    if (f) processFile(f)
  }

  const copyHash = async (type, value) => {
    await navigator.clipboard.writeText(value)
    setCopied((c) => ({ ...c, [type]: true }))
    setTimeout(() => setCopied((c) => ({ ...c, [type]: false })), 2000)
  }

  const getMatchStatus = (hash) => {
    if (!verifyHash.trim() || !hash) return null
    return verifyHash.trim().toLowerCase() === hash.toLowerCase() ? 'match' : 'mismatch'
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center">
          <Hash size={18} className="text-cyber-green" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">File Hash Checker</h1>
          <p className="font-mono text-xs text-cyber-text-muted">MD5 // SHA-1 // SHA-256 // INTEGRITY VERIFICATION</p>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`cyber-panel p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all border-2 border-dashed ${
          dragOver
            ? 'border-cyber-green/60 bg-cyber-green/5'
            : 'border-cyber-border hover:border-cyber-green/30 hover:bg-cyber-green/5'
        }`}
      >
        <input ref={fileRef} type="file" onChange={onFileChange} className="hidden" />

        <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
          dragOver ? 'bg-cyber-green/20 border-cyber-green/50' : 'bg-cyber-dark border border-cyber-border'
        }`}>
          {loading
            ? <Loader size={24} className="text-cyber-green animate-spin" />
            : <Upload size={24} className={dragOver ? 'text-cyber-green' : 'text-cyber-text-muted'} />
          }
        </div>

        {loading ? (
          <div className="text-center space-y-2">
            <p className="font-mono text-sm text-cyber-green">Computing hashes...</p>
            <div className="w-48 h-1.5 bg-cyber-dark rounded-full overflow-hidden">
              <div
                className="h-full bg-cyber-green rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : file ? (
          <div className="text-center">
            <p className="font-mono text-sm text-cyber-green">{file.name}</p>
            <p className="font-mono text-xs text-cyber-text-muted mt-1">{formatFileSize(file.size)}</p>
          </div>
        ) : (
          <div className="text-center space-y-1">
            <p className="font-mono text-sm text-cyber-text">Drop a file here or click to browse</p>
            <p className="font-mono text-xs text-cyber-text-muted">Any file type • Processed entirely in your browser</p>
          </div>
        )}

        {!loading && (
          <div className="flex items-center gap-4 mt-2">
            {['MD5', 'SHA-1', 'SHA-256'].map((algo) => (
              <span key={algo} className="tag-info">{algo}</span>
            ))}
          </div>
        )}
      </div>

      {/* Hash Results */}
      {hashes && (
        <div className="cyber-panel p-5 space-y-4 border border-cyber-green/20 fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={15} className="text-cyber-green" />
            <span className="font-mono text-xs text-cyber-green uppercase tracking-widest">Hash Results</span>
            <span className="tag-safe ml-auto">COMPUTED</span>
          </div>

          {[
            { label: 'MD5', value: hashes.md5, note: 'Legacy — not collision resistant' },
            { label: 'SHA-1', value: hashes.sha1, note: 'Deprecated for security use' },
            { label: 'SHA-256', value: hashes.sha256, note: 'Recommended for integrity checks' },
          ].map(({ label, value, note }) => {
            const match = getMatchStatus(value)
            return (
              <div key={label} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="tag-info">{label}</span>
                    <span className="font-mono text-xs text-cyber-text-muted">{note}</span>
                  </div>
                  {match === 'match' && (
                    <span className="flex items-center gap-1 tag-safe"><Check size={11} /> MATCH</span>
                  )}
                  {match === 'mismatch' && (
                    <span className="flex items-center gap-1 tag-danger"><X size={11} /> MISMATCH</span>
                  )}
                </div>
                <div className={`flex items-center gap-2 p-3 rounded border font-mono text-xs break-all transition-all ${
                  match === 'match' ? 'border-cyber-green/40 bg-cyber-green/5' :
                  match === 'mismatch' ? 'border-cyber-red/40 bg-cyber-red/5' :
                  'border-cyber-border bg-cyber-dark'
                }`}>
                  <span className="flex-1 text-cyber-text">{value}</span>
                  <button
                    onClick={() => copyHash(label, value)}
                    className="flex-shrink-0 text-cyber-text-muted hover:text-cyber-cyan transition-colors"
                  >
                    {copied[label] ? <Check size={13} className="text-cyber-green" /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Verify Panel */}
      <div className="cyber-panel p-5 space-y-3 border border-cyber-green/10">
        <div className="flex items-center gap-2">
          <FileText size={14} className="text-cyber-green" />
          <span className="font-mono text-xs text-cyber-green uppercase tracking-widest">Verify Integrity</span>
        </div>
        <p className="font-mono text-xs text-cyber-text-muted">Paste a known hash from the download page to check if your file matches</p>
        <input
          type="text"
          value={verifyHash}
          onChange={(e) => setVerifyHash(e.target.value)}
          placeholder="Paste expected hash (MD5, SHA-1, or SHA-256)..."
          className="cyber-input font-mono text-xs"
          spellCheck={false}
        />
        {verifyHash && hashes && (
          <div className="flex items-center gap-2">
            {[hashes.md5, hashes.sha1, hashes.sha256].some(h => h.toLowerCase() === verifyHash.trim().toLowerCase()) ? (
              <div className="flex items-center gap-2 font-mono text-sm text-cyber-green">
                <Check size={16} />
                File integrity verified — hash matches
              </div>
            ) : (
              <div className="flex items-center gap-2 font-mono text-sm text-cyber-red">
                <AlertTriangle size={16} />
                Hash mismatch — file may be corrupted or tampered
              </div>
            )}
          </div>
        )}
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-2 px-4 py-3 rounded border border-cyber-border bg-cyber-dark/50">
        <Shield size={13} className="text-cyber-cyan mt-0.5 flex-shrink-0" />
        <p className="font-mono text-xs text-cyber-text-muted">
          Your file never leaves your device. All hash computation uses the native Web Crypto API directly in your browser.
        </p>
      </div>
    </div>
  )
}

// Simple MD5 implementation (browser crypto doesn't support MD5)
function computeMD5(buffer) {
  return new Promise((resolve) => {
    // Simple MD5 — for production use a proper library like md5.js
    const data = new Uint8Array(buffer)
    
    function safeAdd(x, y) {
      const lsw = (x & 0xffff) + (y & 0xffff)
      return (((x >> 16) + (y >> 16) + (lsw >> 16)) << 16) | (lsw & 0xffff)
    }
    function bitRotateLeft(num, cnt) {
      return (num << cnt) | (num >>> (32 - cnt))
    }
    function md5cmn(q, a, b, x, s, t) {
      return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b)
    }
    function md5ff(a, b, c, d, x, s, t) { return md5cmn((b & c) | (~b & d), a, b, x, s, t) }
    function md5gg(a, b, c, d, x, s, t) { return md5cmn((b & d) | (c & ~d), a, b, x, s, t) }
    function md5hh(a, b, c, d, x, s, t) { return md5cmn(b ^ c ^ d, a, b, x, s, t) }
    function md5ii(a, b, c, d, x, s, t) { return md5cmn(c ^ (b | ~d), a, b, x, s, t) }

    function md5blk(s) {
      const md5blks = []
      for (let i = 0; i < 64; i += 4) {
        md5blks[i >> 2] = s[i] + (s[i + 1] << 8) + (s[i + 2] << 16) + (s[i + 3] << 24)
      }
      return md5blks
    }

    const length = data.length
    const tail = new Uint8Array(length % 64 < 56 ? 64 - (length % 64) : 128 - (length % 64))
    tail[0] = 0x80
    const dataWithPad = new Uint8Array(length + tail.length)
    dataWithPad.set(data)
    dataWithPad.set(tail, length)
    const len8 = length * 8
    dataWithPad[dataWithPad.length - 8] = len8 & 0xff
    dataWithPad[dataWithPad.length - 7] = (len8 >>> 8) & 0xff
    dataWithPad[dataWithPad.length - 6] = (len8 >>> 16) & 0xff
    dataWithPad[dataWithPad.length - 5] = (len8 >>> 24) & 0xff

    let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476

    for (let i = 0; i < dataWithPad.length; i += 64) {
      const m = md5blk(dataWithPad.slice(i, i + 64))
      let [aa, bb, cc, dd] = [a, b, c, d]
      a = md5ff(a,b,c,d,m[0],7,-680876936); d = md5ff(d,a,b,c,m[1],12,-389564586); c = md5ff(c,d,a,b,m[2],17,606105819)
      b = md5ff(b,c,d,a,m[3],22,-1044525330); a = md5ff(a,b,c,d,m[4],7,-176418897); d = md5ff(d,a,b,c,m[5],12,1200080426)
      c = md5ff(c,d,a,b,m[6],17,-1473231341); b = md5ff(b,c,d,a,m[7],22,-45705983); a = md5ff(a,b,c,d,m[8],7,1770035416)
      d = md5ff(d,a,b,c,m[9],12,-1958414417); c = md5ff(c,d,a,b,m[10],17,-42063); b = md5ff(b,c,d,a,m[11],22,-1990404162)
      a = md5ff(a,b,c,d,m[12],7,1804603682); d = md5ff(d,a,b,c,m[13],12,-40341101); c = md5ff(c,d,a,b,m[14],17,-1502002290)
      b = md5ff(b,c,d,a,m[15],22,1236535329); a = md5gg(a,b,c,d,m[1],5,-165796510); d = md5gg(d,a,b,c,m[6],9,-1069501632)
      c = md5gg(c,d,a,b,m[11],14,643717713); b = md5gg(b,c,d,a,m[0],20,-373897302); a = md5gg(a,b,c,d,m[5],5,-701558691)
      d = md5gg(d,a,b,c,m[10],9,38016083); c = md5gg(c,d,a,b,m[15],14,-660478335); b = md5gg(b,c,d,a,m[4],20,-405537848)
      a = md5gg(a,b,c,d,m[9],5,568446438); d = md5gg(d,a,b,c,m[14],9,-1019803690); c = md5gg(c,d,a,b,m[3],14,-187363961)
      b = md5gg(b,c,d,a,m[8],20,1163531501); a = md5gg(a,b,c,d,m[13],5,-1444681467); d = md5gg(d,a,b,c,m[2],9,-51403784)
      c = md5gg(c,d,a,b,m[7],14,1735328473); b = md5gg(b,c,d,a,m[12],20,-1926607734); a = md5hh(a,b,c,d,m[5],4,-378558)
      d = md5hh(d,a,b,c,m[8],11,-2022574463); c = md5hh(c,d,a,b,m[11],16,1839030562); b = md5hh(b,c,d,a,m[14],23,-35309556)
      a = md5hh(a,b,c,d,m[1],4,-1530992060); d = md5hh(d,a,b,c,m[4],11,1272893353); c = md5hh(c,d,a,b,m[7],16,-155497632)
      b = md5hh(b,c,d,a,m[10],23,-1094730640); a = md5hh(a,b,c,d,m[13],4,681279174); d = md5hh(d,a,b,c,m[0],11,-358537222)
      c = md5hh(c,d,a,b,m[3],16,-722521979); b = md5hh(b,c,d,a,m[6],23,76029189); a = md5hh(a,b,c,d,m[9],4,-640364487)
      d = md5hh(d,a,b,c,m[12],11,-421815835); c = md5hh(c,d,a,b,m[15],16,530742520); b = md5hh(b,c,d,a,m[2],23,-995338651)
      a = md5ii(a,b,c,d,m[0],6,-198630844); d = md5ii(d,a,b,c,m[7],10,1126891415); c = md5ii(c,d,a,b,m[14],15,-1416354905)
      b = md5ii(b,c,d,a,m[5],21,-57434055); a = md5ii(a,b,c,d,m[12],6,1700485571); d = md5ii(d,a,b,c,m[3],10,-1894986606)
      c = md5ii(c,d,a,b,m[10],15,-1051523); b = md5ii(b,c,d,a,m[1],21,-2054922799); a = md5ii(a,b,c,d,m[8],6,1873313359)
      d = md5ii(d,a,b,c,m[15],10,-30611744); c = md5ii(c,d,a,b,m[6],15,-1560198380); b = md5ii(b,c,d,a,m[13],21,1309151649)
      a = md5ii(a,b,c,d,m[4],6,-145523070); d = md5ii(d,a,b,c,m[11],10,-1120210379); c = md5ii(c,d,a,b,m[2],15,718787259)
      b = md5ii(b,c,d,a,m[9],21,-343485551)
      a = safeAdd(a, aa); b = safeAdd(b, bb); c = safeAdd(c, cc); d = safeAdd(d, dd)
    }

    const hex = [a, b, c, d].map(n => {
      let s = ''
      for (let i = 0; i < 4; i++) {
        s += ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, '0')
      }
      return s
    }).join('')

    resolve(hex)
  })
}
