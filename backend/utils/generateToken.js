const jwt = require("jsonwebtoken");

// Signs a JWT carrying the user's id and role. Role is embedded so the
// frontend can render the right UI immediately after login without an
// extra round trip, though the backend never trusts this claim alone -
// authMiddleware always re-fetches the user from the database.
const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

module.exports = generateToken;
