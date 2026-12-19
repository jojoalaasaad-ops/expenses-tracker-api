const express = require('express')
const mongoose = require('mongoose')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')

const router = new express.Router()

// Malformed ids can never match a document, so treat them as "not found"
const checkId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).send({ error: 'Expense not found' })
  }
  next()
}

// Create
router.post('/expenses', auth, async (req, res) => {
  try {
    const expense = new Expense({ ...req.body, owner: req.user._id }) // owner is forced
    await expense.save()
    res.status(201).send(expense)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Read all (own only)
router.get('/expenses', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ owner: req.user._id })
    res.send(expenses)
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

// Read one
router.get('/expenses/:id', auth, checkId, async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, owner: req.user._id })
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.send(expense)
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

// Update
router.patch('/expenses/:id', auth, checkId, async (req, res) => {
  const updates = Object.keys(req.body)
  const allowed = ['title', 'amount', 'category', 'notes', 'isPaid'] // owner can't be changed
  if (!updates.every((u) => allowed.includes(u))) {
    return res.status(400).send({ error: 'Invalid updates!' })
  }

  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.send(expense)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Delete
router.delete('/expenses/:id', auth, checkId, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    })
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.send(expense)
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

module.exports = router
