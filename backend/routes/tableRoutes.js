const express = require("express");
const {
  getTables,
  getAllTablesAdmin,
  getAvailableTables,
  createTable,
  updateTable,
  deleteTable,
} = require("../controllers/tableController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { tableRules } = require("../middleware/validators");

const router = express.Router();

router.use(protect); // every table route requires login

router.get("/", getTables);
router.get("/available", getAvailableTables);
router.get("/all", adminOnly, getAllTablesAdmin);
router.post("/", adminOnly, tableRules, createTable);
router.put("/:id", adminOnly, updateTable);
router.delete("/:id", adminOnly, deleteTable);

module.exports = router;
