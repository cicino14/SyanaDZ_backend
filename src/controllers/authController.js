const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  })
}

// @POST /api/auth/register
const register = async (req, res) => {
  try {
    const { fullName, phone, password, role, specialties } = req.body

    // Validation basique
    if (!fullName || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'Tous les champs obligatoires sont requis' })
    }

    if (!['client', 'technician'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Rôle invalide' })
    }

    // Vérifier si le numéro existe déjà
    const existingUser = await User.findOne({ phone })
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Ce numéro de téléphone est déjà utilisé' })
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 12)

    // Créer l'utilisateur
    const user = await User.create({
      fullName,
      phone,
      passwordHash,
      role,
      specialties: role === 'technician' ? (specialties || []) : [],
      isVerified: role === 'client' ? true : false
    })

    const token = generateToken(user._id)

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @POST /api/auth/login
const login = async (req, res) => {
  try {
    const { phone, password } = req.body

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Téléphone et mot de passe requis' })
    }

    // Trouver l'utilisateur
    const user = await User.findOne({ phone })
    if (!user) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' })
    }

    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' })
    }

    const token = generateToken(user._id)

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        specialties: user.specialties
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/auth/me
const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user })
}

module.exports = { register, login, getMe }