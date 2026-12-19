const mongoose = require('mongoose')
const validator = require('validator')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET || 'expense-tracker-secret'

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(value) {
      if (!validator.isEmail(value)) throw new Error('Email is invalid')
    },
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/
      if (!regex.test(value)) {
        throw new Error(
          'Password must contain uppercase, lowercase, a number and a special character (!@#$%^&*)'
        )
      }
    },
  },
  age: {
    type: Number,
    default: 18,
    validate(value) {
      if (value <= 0) throw new Error('Age must be greater than 0')
    },
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(value) {
      if (value < 0) throw new Error('Monthly budget must be >= 0')
    },
  },
  tokens: [{ type: String, required: true }],
})

// Hash the password only when it has been created or changed
userSchema.pre('save', async function (next) {
  const user = this
  if (user.isModified('password')) {
    user.password = await bcryptjs.hash(user.password, 8)
  }
  next()
})

userSchema.statics.findByCredentials = async (email, password) => {
  const user = await User.findOne({ email })
  if (!user) throw new Error('Unable to login')

  const isMatch = await bcryptjs.compare(password, user.password)
  if (!isMatch) throw new Error('Unable to login')

  return user
}

userSchema.methods.generateToken = async function () {
  const user = this
  const token = jwt.sign({ _id: user._id.toString() }, SECRET)
  user.tokens.push(token)
  await user.save()
  return token
}

// Called automatically by res.send / res.json
userSchema.methods.toJSON = function () {
  const userObject = this.toObject()
  delete userObject.password
  delete userObject.tokens
  return userObject
}

const User = mongoose.model('User', userSchema)
module.exports = User
