const express = require('express')
const { body, validationResult } = require('express-validator')
const { lookupUrl } = require('../services/virustotal')
const authMiddleware = require('../middleware/auth')
const Scan = require('../models/Scan')

const router = express.Router()

// POST /api/phishing/scan
router.post('/scan', [
  body('url').isURL({ require_protocol: false }).withMessage('Invalid URL format'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg })
  }

  const { url } = req.body

  try {
    const vtResult = await lookupUrl(url)

    // Optionally save to scan history if user is authenticated
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken')
        const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

        const risk = vtResult.malicious > 3 ? 'HIGH'
          : vtResult.malicious > 0 || vtResult.suspicious > 2 ? 'MEDIUM'
          : 'LOW'

        await Scan.create({
          userId: decoded.userId,
          type: 'phishing',
          input: url.substring(0, 500),
          result: {
            malicious: vtResult.malicious,
            suspicious: vtResult.suspicious,
            risk,
          },
        })
      } catch {} // Non-blocking — don't fail the scan if save fails
    }

    res.json(vtResult)
  } catch (err) {
    console.error('Phishing scan error:', err.message)

    if (err.message.includes('API key not configured')) {
      return res.status(503).json({ message: 'VirusTotal not configured', code: 'VT_NOT_CONFIGURED' })
    }
    if (err.message.includes('rate limit')) {
      return res.status(429).json({ message: err.message })
    }

    res.status(500).json({ message: 'Scan failed: ' + err.message })
  }
})

module.exports = router
