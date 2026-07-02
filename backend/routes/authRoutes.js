const express = require("express");
const { registerUser, loginUser, getProfile } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { registerRules, loginRules } = require("../middleware/validators");

const router = express.Router();

router.post("/register", registerRules, registerUser);
router.post("/login", loginRules, loginUser);
router.get("/me", protect, getProfile);

module.exports = router;
