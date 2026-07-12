const User = require('../models/User')
const Request = require('../models/Request')
const Review = require('../models/Review')

// @GET /api/admin/technicians — Liste tous les techniciens
const getAllTechnicians = async (req, res) => {
  try {
    const { verified } = req.query

    const filter = { role: 'technician' }
    if (verified === 'true') filter.isVerified = true
    if (verified === 'false') filter.isVerified = false

    const technicians = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, count: technicians.length, technicians })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/admin/technicians/:id/verify — Valider ou rejeter un technicien
const verifyTechnician = async (req, res) => {
  try {
    const { isVerified } = req.body

    if (typeof isVerified !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isVerified doit être true ou false' })
    }

    const technician = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'technician' },
      { isVerified },
      { new: true }
    ).select('-passwordHash')

    if (!technician) {
      return res.status(404).json({ success: false, message: 'Technicien introuvable' })
    }

    res.status(200).json({
      success: true,
      message: isVerified ? 'Technicien validé' : 'Technicien rejeté',
      technician
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/admin/users — Liste tous les utilisateurs
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query

    const filter = {}
    if (role) filter.role = role

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, count: users.length, users })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @DELETE /api/admin/users/:id — Supprimer un utilisateur
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)

    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable' })
    }

    res.status(200).json({ success: true, message: 'Utilisateur supprimé' })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/admin/requests — Liste toutes les demandes
const getAllRequests = async (req, res) => {
  try {
    const { status, category } = req.query

    const filter = {}
    if (status) filter.status = status
    if (category) filter.category = category

    const requests = await Request.find(filter)
      .populate('clientId', 'fullName phone')
      .populate('technicianId', 'fullName phone')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, count: requests.length, requests })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/admin/stats — Statistiques générales
const getStats = async (req, res) => {
  try {
    const [
      totalClients,
      totalTechnicians,
      pendingVerification,
      totalRequests,
      completedRequests,
      totalReviews
    ] = await Promise.all([
      User.countDocuments({ role: 'client' }),
      User.countDocuments({ role: 'technician', isVerified: true }),
      User.countDocuments({ role: 'technician', isVerified: false }),
      Request.countDocuments(),
      Request.countDocuments({ status: 'completed' }),
      Review.countDocuments()
    ])

    res.status(200).json({
      success: true,
      stats: {
        users: { totalClients, totalTechnicians, pendingVerification },
        requests: { total: totalRequests, completed: completedRequests, completionRate: totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) + '%' : '0%' },
        reviews: { total: totalReviews }
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { getAllTechnicians, verifyTechnician, getAllUsers, deleteUser, getAllRequests, getStats }