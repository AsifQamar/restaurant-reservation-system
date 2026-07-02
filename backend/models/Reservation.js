const mongoose = require("mongoose");

// Fixed set of time slots the restaurant accepts. Keeping this closed (an
// enum) rather than free-text time input is what makes overlap detection
// simple and reliable: two reservations only conflict if they share both the
// exact date AND the exact slot.
const TIME_SLOTS = [
  "12:00-13:30",
  "13:30-15:00",
  "18:00-19:30",
  "19:30-21:00",
  "21:00-22:30",
];

const reservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      required: true,
    },
    date: {
      // Stored as a plain YYYY-MM-DD string to avoid timezone drift issues
      // that come with Date objects when only the calendar day matters.
      type: String,
      required: [true, "Reservation date is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
    },
    timeSlot: {
      type: String,
      required: [true, "Time slot is required"],
      enum: TIME_SLOTS,
    },
    guests: {
      type: Number,
      required: [true, "Number of guests is required"],
      min: [1, "There must be at least 1 guest"],
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

// A partial unique index: only "confirmed" reservations are considered when
// enforcing uniqueness of (table, date, timeSlot). This is the database-level
// safety net against double booking; the controller also checks explicitly
// before insert so it can return a friendly 409 instead of a raw Mongo error.
reservationSchema.index(
  { table: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: "confirmed" } }
);

reservationSchema.statics.TIME_SLOTS = TIME_SLOTS;

module.exports = mongoose.model("Reservation", reservationSchema);
