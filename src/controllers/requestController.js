const Request = require('../models/Request')
const User = require('../models/User')
const Notification = require('../models/Notification')

// @POST /api/requests — Client crée une demande
const createRequest = async (req, res) => {
  try {
    const { category, description, longitude, latitude, address } = req.body

    if (!category || !description || !longitude || !latitude || !address) {
      return res.status(400).json({ success: false, message: 'Tous les champs sont requis' })
    }

    // Créer la demande
    const request = await Request.create({
      clientId: req.user._id,
      category,
      description,
      address,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      },
      statusHistory: [{
        status: 'pending',
        changedBy: req.user._id
      }]
    })

    // Chercher les techniciens proches disponibles
    const nearbyTechnicians = await User.find({
      role: 'technician',
      isVerified: true,
      isAvailable: true,
      specialties: { $in: [category] },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: 10000 // 10 km
        }
      }
    }).limit(10).select('fullName phone fcmToken')

    // Créer une notification pour chaque technicien proche
    if (nearbyTechnicians.length > 0) {
      const notifications = nearbyTechnicians.map(tech => ({
        userId: tech._id,
        type: 'new_request',
        title: 'Nouvelle demande',
        body: `Nouvelle demande de ${category} près de vous — ${address}`,
        data: { requestId: request._id }
      }))
      await Notification.insertMany(notifications)
    }

    res.status(201).json({
      success: true,
      request,
      nearbyTechnicians: nearbyTechnicians.length,
      message: `Demande créée — ${nearbyTechnicians.length} technicien(s) notifié(s)`
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/requests — Technicien voit les demandes disponibles
const getAvailableRequests = async (req, res) => {
  try {
    const { category } = req.query

    const filter = {
      status: 'pending',
      technicianId: null
    }

    if (category) filter.category = category

    const requests = await Request.find(filter)
      .populate('clientId', 'fullName phone')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, count: requests.length, requests })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/requests/my — Client ou technicien voit ses demandes
const getMyRequests = async (req, res) => {
  try {
    const filter = req.user.role === 'client'
      ? { clientId: req.user._id }
      : { technicianId: req.user._id }

    const requests = await Request.find(filter)
      .populate('clientId', 'fullName phone')
      .populate('technicianId', 'fullName phone rating')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, count: requests.length, requests })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/requests/:id/accept — Technicien accepte une demande
const acceptRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)

    if (!request) {
      return res.status(404).json({ success: false, message: 'Demande introuvable' })
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Demande déjà prise en charge' })
    }

    request.technicianId = req.user._id
    request.status = 'accepted'
    request.statusHistory.push({ status: 'accepted', changedBy: req.user._id })
    await request.save()

    // Notifier le client
    await Notification.create({
      userId: request.clientId,
      type: 'request_accepted',
      title: 'Demande acceptée',
      body: `${req.user.fullName} a accepté votre demande`,
      data: { requestId: request._id }
    })

    res.status(200).json({ success: true, request })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/requests/:id/complete — Technicien termine une demande
const completeRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)

    if (!request) {
      return res.status(404).json({ success: false, message: 'Demande introuvable' })
    }

    if (request.technicianId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorisé' })
    }

    if (request.status !== 'accepted' && request.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Statut invalide pour terminer' })
    }

    request.status = 'completed'
    request.statusHistory.push({ status: 'completed', changedBy: req.user._id })
    await request.save()

    // Notifier le client
    await Notification.create({
      userId: request.clientId,
      type: 'request_completed',
      title: 'Intervention terminée',
      body: 'Votre demande a été complétée. Laissez un avis !',
      data: { requestId: request._id }
    })

    res.status(200).json({ success: true, request })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/requests/:id/cancel — Client annule une demande
const cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)

    if (!request) {
      return res.status(404).json({ success: false, message: 'Demande introuvable' })
    }

    if (request.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorisé' })
    }

    if (['completed', 'cancelled'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'Impossible d\'annuler cette demande' })
    }

    request.status = 'cancelled'
    request.statusHistory.push({ status: 'cancelled', changedBy: req.user._id })
    await request.save()

    res.status(200).json({ success: true, message: 'Demande annulée', request })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = {
  createRequest,
  getAvailableRequests,
  getMyRequests,
  acceptRequest,
  completeRequest,
  cancelRequest
}