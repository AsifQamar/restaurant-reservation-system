const express = require("express");
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  getAllReservations,
  updateReservation,
  adminCancelReservation,
} = require("../controllers/reservationController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { reservationRules } = require("../middleware/validators");

const router = express.Router();

router.use(protect); // every reservation route requires login

// Customer routes
router.post("/", reservationRules, createReservation);
router.get("/my", getMyReservations);
router.put("/:id/cancel", cancelMyReservation);

// Admin routes
router.get("/", adminOnly, getAllReservations);
router.put("/:id", adminOnly, updateReservation);
router.put("/:id/admin-cancel", adminOnly, adminCancelReservation);

module.exports = router;
