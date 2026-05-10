const express = require('express')
const authMiddleware = require('../middleware/auth')
const Scan = require('../models/Scan')

const router = express.Router()

// All scan routes require authentication
router.use(authMiddleware)

// GET /api/scans — get user's scan history
router.get('/', async (req, res) => {
  try {
    const scans = await Scan.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    res.json({ scans })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch scans' })
  }
})

// GET /api/scans/stats — aggregated stats
router.get('/stats', async (req, res) => {
  try {
    const [total, byTypeArr] = await Promise.all([
      Scan.countDocuments({ userId: req.user._id }),
      Scan.aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
    ])

    const byType = byTypeArr.reduce((acc, { _id, count }) => {
      acc[_id] = count
      return acc
    }, {})

    res.json({ total, byType })
  } catch {
    res.status(500).json({ message: 'Failed to fetch stats' })
  }
})

// POST /api/scans — save a scan manually
router.post('/', async (req, res) => {
  try {
    const { type, input, result } = req.body

    if (!['password', 'phishing', 'hash'].includes(type)) {
      return res.status(400).json({ message: 'Invalid scan type' })
    }

    const scan = await Scan.create({
      userId: req.user._id,
      type,
      input: (input || '').substring(0, 500),
      result,
    })

    res.status(201).json({ scan })
  } catch {
    res.status(500).json({ message: 'Failed to save scan' })
  }
})

// DELETE /api/scans/:id — delete a scan
router.delete('/:id', async (req, res) => {
  try {
    const scan = await Scan.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    })

    if (!scan) return res.status(404).json({ message: 'Scan not found' })
    res.json({ message: 'Deleted' })
  } catch {
    res.status(500).json({ message: 'Failed to delete scan' })
  }
})

module.exports = router
