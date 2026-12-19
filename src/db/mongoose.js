const mongoose = require('mongoose')

mongoose
  .connect(process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/expense-tracker')
  .then(() => console.log('Connected to MongoDB'))
  .catch((e) => console.error('MongoDB connection error:', e.message))

module.exports = mongoose
