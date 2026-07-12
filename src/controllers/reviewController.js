const Review = require('../models/Review')
const Request = require('../models/Request')
const User = require('../models/User')
const Notification = require('../models/Notification')

// @POST /api/reviews — Client laisse un avis
const createReview = async (req, res) => {
  try {
    const { requestId, rating, comment } = req.body

    if (!requestId || !rating) {
      return res.status(400).json({ success: false, message: 'requestId et rating sont requis' })
    }

    // Vérifier que la demande existe et est terminée
    const request = await Request.findById(requestId)
    if (!request) {
      return res.status(404).json({ success: false, message: 'Demande introuvable' })
    }

    if (request.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'La demande doit être terminée pour laisser un avis' })
    }

    if (request.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorisé' })
    }

    // Vérifier qu'un avis n'existe pas déjà
    const existingReview = await Review.findOne({ requestId })
    if (existingReview) {
      return res.status(409).json({ success: false, message: 'Un avis existe déjà pour cette demande' })
    }

    // Créer l'avis
    const review = await Review.create({
      requestId,
      clientId: req.user._id,
      technicianId: request.technicianId,
      rating,
      comment: comment || null
    })

    // Mettre à jour le rating moyen du technicien
    const allReviews = await Review.find({ technicianId: request.technicianId })
    const average = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length

    await User.findByIdAndUpdate(request.technicianId, {
      rating: {
        average: Math.round(average * 10) / 10,
        count: allReviews.length
      }
    })

    // Notifier le technicien
    await Notification.create({
      userId: request.technicianId,
      type: 'review_received',
      title: 'Nouvel avis reçu',
      body: `Vous avez reçu un avis de ${rating} étoiles`,
      data: { requestId, reviewId: review._id }
    })

    res.status(201).json({ success: true, review })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/reviews/technician/:id — Voir les avis d'un technicien
const getTechnicianReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ technicianId: req.params.id })
      .populate('clientId', 'fullName avatarUrl')
      .sort({ createdAt: -1 })

    const technician = await User.findById(req.params.id).select('fullName rating')

    res.status(200).json({
      success: true,
      technician,
      count: reviews.length,
      reviews
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { createReview, getTechnicianReviews }