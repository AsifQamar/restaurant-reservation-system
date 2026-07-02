const { body, validationResult } = require("express-validator");
const { TIME_SLOTS } = require("../models/Reservation");

// Runs after any validator chain below; turns express-validator's error
// array into a single 400 response with a readable message.
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors
        .array()
        .map((e) => e.msg)
        .join(", "),
    });
  }
  next();
};

const registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  handleValidation,
];

const loginRules = [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidation,
];

const reservationRules = [
  body("table").isMongoId().withMessage("A valid table is required"),
  body("date")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format"),
  body("timeSlot").isIn(TIME_SLOTS).withMessage("Invalid time slot"),
  body("guests").isInt({ min: 1 }).withMessage("Guests must be at least 1"),
  handleValidation,
];

const tableRules = [
  body("tableNumber").isInt({ min: 1 }).withMessage("Table number must be a positive integer"),
  body("capacity").isInt({ min: 1 }).withMessage("Capacity must be at least 1"),
  handleValidation,
];

module.exports = { registerRules, loginRules, reservationRules, tableRules };
