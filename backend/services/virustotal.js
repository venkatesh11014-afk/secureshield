const axios = require('axios')
const crypto = require('crypto')

const VT_API_KEY = process.env.VIRUSTOTAL_API_KEY
const VT_BASE = 'https://www.virustotal.com/api/v3'

/**
 * Scan a URL using VirusTotal's API
 * Steps:
 * 1. Submit URL for analysis
 * 2. Retrieve the report
 */
async function scanUrl(url) {
  if (!VT_API_KEY) {
    throw new Error('VirusTotal API key not configured')
  }

  const headers = { 'x-apikey': VT_API_KEY }

  try {
    // Step 1: Submit URL for scan
    const formData = new URLSearchParams({ url })
    const submitRes = await axios.post(`${VT_BASE}/urls`, formData.toString(), {
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 10000,
    })

    const analysisId = submitRes.data.data.id

    // Step 2: Wait briefly then get report
    await sleep(2000)

    const reportRes = await axios.get(`${VT_BASE}/analyses/${analysisId}`, {
      headers,
      timeout: 10000,
    })

    const stats = reportRes.data.data.attributes.stats
    const results = reportRes.data.data.attributes.results || {}

    // Extract malicious engine results
    const engines = Object.entries(results)
      .filter(([_, v]) => v.category !== 'undetected' && v.category !== 'timeout')
      .map(([engine, v]) => ({
        engine,
        category: v.category,
        result: v.result,
      }))
      .sort((a, b) => {
        if (a.category === 'malicious') return -1
        if (b.category === 'malicious') return 1
        return 0
      })
      .slice(0, 20)

    return {
      malicious: stats.malicious || 0,
      suspicious: stats.suspicious || 0,
      harmless: stats.harmless || 0,
      undetected: stats.undetected || 0,
      engines,
      scanDate: new Date().toISOString(),
      analysisId,
    }
  } catch (err) {
    if (err.response?.status === 429) {
      throw new Error('VirusTotal rate limit exceeded. Please try again in a minute.')
    }
    if (err.response?.status === 401) {
      throw new Error('Invalid VirusTotal API key')
    }
    throw new Error(`VirusTotal scan failed: ${err.message}`)
  }
}

/**
 * Look up a URL by its hash (faster than resubmitting)
 */
async function lookupUrl(url) {
  if (!VT_API_KEY) throw new Error('VirusTotal API key not configured')

  const urlId = Buffer.from(url).toString('base64').replace(/=/g, '')
  const headers = { 'x-apikey': VT_API_KEY }

  try {
    const res = await axios.get(`${VT_BASE}/urls/${urlId}`, {
      headers,
      timeout: 8000,
    })

    const attrs = res.data.data.attributes
    const stats = attrs.last_analysis_stats || {}
    const results = attrs.last_analysis_results || {}

    const engines = Object.entries(results)
      .filter(([_, v]) => v.category !== 'undetected')
      .map(([engine, v]) => ({ engine, category: v.category, result: v.result }))
      .sort((a, b) => (a.category === 'malicious' ? -1 : 1))
      .slice(0, 20)

    return {
      malicious: stats.malicious || 0,
      suspicious: stats.suspicious || 0,
      harmless: stats.harmless || 0,
      undetected: stats.undetected || 0,
      engines,
      scanDate: attrs.last_analysis_date
        ? new Date(attrs.last_analysis_date * 1000).toISOString()
        : null,
      fromCache: true,
    }
  } catch (err) {
    if (err.response?.status === 404) {
      // URL not in VT database yet — submit for fresh scan
      return scanUrl(url)
    }
    throw err
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

module.exports = { scanUrl, lookupUrl }
