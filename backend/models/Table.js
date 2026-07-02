const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: [true, "Table number is required"],
      unique: true,
    },
    capacity: {
      type: Number,
      required: [true, "Seating capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    location: {
      type: String,
      enum: ["indoor", "outdoor", "window", "private"],
      default: "indoor",
    },
    isActive: {
      type: Boolean,
      default: true, // inactive tables are excluded from booking (e.g. under maintenance)
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
