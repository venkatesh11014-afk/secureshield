// Password analysis utilities

export function analyzePassword(password) {
  if (!password) return null

  const len = password.length

  // Character sets
  const hasLower = /[a-z]/.test(password)
  const hasUpper = /[A-Z]/.test(password)
  const hasDigit = /[0-9]/.test(password)
  const hasSymbol = /[^a-zA-Z0-9]/.test(password)
  const hasUnicode = /[^\x00-\x7F]/.test(password)

  // Charset size
  let charsetSize = 0
  if (hasLower) charsetSize += 26
  if (hasUpper) charsetSize += 26
  if (hasDigit) charsetSize += 10
  if (hasSymbol) charsetSize += 32
  if (hasUnicode) charsetSize += 1000

  // Entropy
  const entropy = charsetSize > 0 ? len * Math.log2(charsetSize) : 0

  // Crack time (brute force at 1B guesses/sec)
  const combinations = Math.pow(charsetSize, len)
  const secondsToCrack = combinations / 1e9 / 2 // average case

  // Patterns that reduce score
  const issues = []
  const suggestions = []

  // Check for common patterns
  if (/^[a-z]+$/.test(password)) {
    issues.push('Only lowercase letters')
    suggestions.push('Add uppercase letters, numbers, and symbols')
  }
  if (/^[0-9]+$/.test(password)) {
    issues.push('Only digits')
    suggestions.push('Mix letters and symbols with numbers')
  }
  if (/(.)\1{2,}/.test(password)) {
    issues.push('Repeated characters detected')
    suggestions.push('Avoid repeating the same character 3+ times')
  }
  if (/(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|890)/i.test(password)) {
    issues.push('Sequential pattern detected')
    suggestions.push('Avoid sequential characters like "abc" or "123"')
  }
  if (/^(password|passw0rd|qwerty|letmein|welcome|admin|root|user|login|master|dragon|monkey|shadow|sunshine|princess|iloveyou|baseball|football|superman|batman)/i.test(password)) {
    issues.push('Common password detected!')
    suggestions.push('This password is in breach databases — use something unique')
  }
  if (len < 8) {
    issues.push('Too short (< 8 chars)')
    suggestions.push('Use at least 12 characters for good security')
  } else if (len < 12) {
    suggestions.push('Aim for 16+ characters for better security')
  }
  if (!hasLower) suggestions.push('Add lowercase letters')
  if (!hasUpper) suggestions.push('Add uppercase letters')
  if (!hasDigit) suggestions.push('Add numbers')
  if (!hasSymbol) suggestions.push('Add special characters (!@#$%^&*)')

  // Score calculation (0-100)
  let score = 0

  // Length points (max 35)
  score += Math.min(35, (len / 20) * 35)

  // Charset diversity (max 25)
  const charsetTypes = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length
  score += (charsetTypes / 4) * 25

  // Entropy bonus (max 25)
  score += Math.min(25, (entropy / 100) * 25)

  // Penalties
  score -= issues.length * 8
  score = Math.max(0, Math.min(100, Math.round(score)))

  // Rating
  let rating, ratingColor
  if (score >= 80) { rating = 'STRONG'; ratingColor = 'green' }
  else if (score >= 60) { rating = 'GOOD'; ratingColor = 'cyan' }
  else if (score >= 40) { rating = 'FAIR'; ratingColor = 'yellow' }
  else if (score >= 20) { rating = 'WEAK'; ratingColor = 'red' }
  else { rating = 'CRITICAL'; ratingColor = 'red' }

  return {
    score,
    rating,
    ratingColor,
    entropy: Math.round(entropy),
    charsetSize,
    crackTime: formatCrackTime(secondsToCrack),
    charsets: { hasLower, hasUpper, hasDigit, hasSymbol, hasUnicode },
    issues,
    suggestions,
    length: len,
  }
}

function formatCrackTime(seconds) {
  if (!isFinite(seconds) || seconds > 1e30) return 'Centuries+'
  if (seconds < 1) return 'Instant'
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`
  if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`
  if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`
  if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`
  if (seconds < 31536000 * 1e6) return `${Math.round(seconds / 31536000 / 1000)}K years`
  if (seconds < 31536000 * 1e9) return `${Math.round(seconds / 31536000 / 1e6)}M years`
  return 'Billions of years'
}

export function generatePassword(length = 20, options = {}) {
  const {
    uppercase = true,
    lowercase = true,
    digits = true,
    symbols = true,
  } = options

  let charset = ''
  if (lowercase) charset += 'abcdefghijklmnopqrstuvwxyz'
  if (uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  if (digits) charset += '0123456789'
  if (symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?'

  if (!charset) return ''

  const array = new Uint32Array(length)
  crypto.getRandomValues(array)

  let password = ''
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length]
  }

  // Ensure at least one of each selected type
  const ensure = []
  if (lowercase) ensure.push('abcdefghijklmnopqrstuvwxyz')
  if (uppercase) ensure.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  if (digits) ensure.push('0123456789')
  if (symbols) ensure.push('!@#$%^&*()_+-=[]{}|;:,.<>?')

  const randomBytes = new Uint32Array(ensure.length)
  crypto.getRandomValues(randomBytes)

  const chars = password.split('')
  ensure.forEach((set, i) => {
    const pos = randomBytes[i] % length
    const charArr = new Uint32Array(1)
    crypto.getRandomValues(charArr)
    chars[pos] = set[charArr[0] % set.length]
  })

  return chars.join('')
}
