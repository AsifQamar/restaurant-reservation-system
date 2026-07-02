const Reservation = require("../models/Reservation");
const Table = require("../models/Table");

// Shared helper: throws a 409-flavoured error object if the given table is
// already confirmed-booked for that date + timeSlot. Used by both create and
// update so the same rule is enforced in one place.
const assertTableIsFree = async (tableId, date, timeSlot, excludeReservationId = null) => {
  const query = { table: tableId, date, timeSlot, status: "confirmed" };
  if (excludeReservationId) query._id = { $ne: excludeReservationId };

  const clash = await Reservation.findOne(query);
  if (clash) {
    const err = new Error("This table is already booked for the selected date and time slot");
    err.statusCode = 409;
    throw err;
  }
};

// @desc    Create a reservation for the logged-in customer
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res, next) => {
  try {
    const { table: tableId, date, timeSlot, guests } = req.body;

    const table = await Table.findById(tableId);
    if (!table || !table.isActive) {
      return res.status(404).json({ message: "Selected table does not exist or is inactive" });
    }

    if (guests > table.capacity) {
      return res.status(400).json({
        message: `Table ${table.tableNumber} seats up to ${table.capacity} guests, but ${guests} were requested`,
      });
    }

    // Reject dates in the past
    const today = new Date().toISOString().slice(0, 10);
    if (date < today) {
      return res.status(400).json({ message: "Reservation date cannot be in the past" });
    }

    await assertTableIsFree(tableId, date, timeSlot);

    const reservation = await Reservation.create({
      user: req.user._id,
      table: tableId,
      date,
      timeSlot,
      guests,
    });

    const populated = await reservation.populate("table", "tableNumber capacity location");
    res.status(201).json(populated);
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
    next(error);
  }
};

// @desc    Get all reservations belonging to the logged-in customer
// @route   GET /api/reservations/my
// @access  Private
const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate("table", "tableNumber capacity location")
      .sort({ date: -1, createdAt: -1 });
    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel one of the logged-in customer's own reservations
// @route   PUT /api/reservations/:id/cancel
// @access  Private
const cancelMyReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    if (reservation.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only cancel your own reservations" });
    }
    if (reservation.status === "cancelled") {
      return res.status(400).json({ message: "Reservation is already cancelled" });
    }

    reservation.status = "cancelled";
    await reservation.save();
    res.json({ message: "Reservation cancelled", reservation });
  } catch (error) {
    next(error);
  }
};

// @desc    Get every reservation in the system, optionally filtered by date
// @route   GET /api/reservations?date=YYYY-MM-DD
// @access  Private/Admin
const getAllReservations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.date) filter.date = req.query.date;
    if (req.query.status) filter.status = req.query.status;

    const reservations = await Reservation.find(filter)
      .populate("table", "tableNumber capacity location")
      .populate("user", "name email")
      .sort({ date: -1, timeSlot: 1 });

    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: update any reservation's date, time slot, table or guests
// @route   PUT /api/reservations/:id
// @access  Private/Admin
const updateReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    const { table: tableId, date, timeSlot, guests, status } = req.body;
    const targetTableId = tableId || reservation.table;
    const targetDate = date || reservation.date;
    const targetSlot = timeSlot || reservation.timeSlot;

    if (tableId || guests) {
      const table = await Table.findById(targetTableId);
      if (!table) return res.status(404).json({ message: "Selected table does not exist" });
      const targetGuests = guests || reservation.guests;
      if (targetGuests > table.capacity) {
        return res.status(400).json({
          message: `Table ${table.tableNumber} seats up to ${table.capacity} guests, but ${targetGuests} were requested`,
        });
      }
    }

    if (tableId || date || timeSlot) {
      await assertTableIsFree(targetTableId, targetDate, targetSlot, reservation._id);
    }

    if (tableId) reservation.table = tableId;
    if (date) reservation.date = date;
    if (timeSlot) reservation.timeSlot = timeSlot;
    if (guests) reservation.guests = guests;
    if (status) reservation.status = status;

    const updated = await reservation.save();
    const populated = await updated.populate("table", "tableNumber capacity location");
    res.json(populated);
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
    next(error);
  }
};

// @desc    Admin: cancel any reservation
// @route   PUT /api/reservations/:id/admin-cancel
// @access  Private/Admin
const adminCancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    reservation.status = "cancelled";
    await reservation.save();
    res.json({ message: "Reservation cancelled", reservation });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  getAllReservations,
  updateReservation,
  adminCancelReservation,
};
