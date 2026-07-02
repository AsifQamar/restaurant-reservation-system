const Table = require("../models/Table");
const Reservation = require("../models/Reservation");

// @desc    List all active tables
// @route   GET /api/tables
// @access  Private (any authenticated user)
const getTables = async (req, res, next) => {
  try {
    const tables = await Table.find({ isActive: true }).sort("tableNumber");
    res.json(tables);
  } catch (error) {
    next(error);
  }
};

// @desc    List every table, including inactive ones (admin management view)
// @route   GET /api/tables/all
// @access  Private/Admin
const getAllTablesAdmin = async (req, res, next) => {
  try {
    const tables = await Table.find().sort("tableNumber");
    res.json(tables);
  } catch (error) {
    next(error);
  }
};

// @desc    Find tables that are free for a given date + time slot and can
//          seat the requested number of guests. This is what the "new
//          reservation" screen calls before letting the customer submit.
// @route   GET /api/tables/available?date=YYYY-MM-DD&timeSlot=..&guests=2
// @access  Private
const getAvailableTables = async (req, res, next) => {
  try {
    const { date, timeSlot, guests } = req.query;

    if (!date || !timeSlot || !guests) {
      return res.status(400).json({ message: "date, timeSlot and guests are all required" });
    }

    const bookedTableIds = await Reservation.find({
      date,
      timeSlot,
      status: "confirmed",
    }).distinct("table");

    const availableTables = await Table.find({
      isActive: true,
      capacity: { $gte: Number(guests) },
      _id: { $nin: bookedTableIds },
    }).sort("capacity");

    res.json(availableTables);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new table
// @route   POST /api/tables
// @access  Private/Admin
const createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    const existing = await Table.findOne({ tableNumber });
    if (existing) {
      return res.status(409).json({ message: `Table ${tableNumber} already exists` });
    }

    const table = await Table.create({ tableNumber, capacity, location });
    res.status(201).json(table);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a table (capacity, location, active status)
// @route   PUT /api/tables/:id
// @access  Private/Admin
const updateTable = async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    const { capacity, location, isActive, tableNumber } = req.body;
    if (tableNumber !== undefined) table.tableNumber = tableNumber;
    if (capacity !== undefined) table.capacity = capacity;
    if (location !== undefined) table.location = location;
    if (isActive !== undefined) table.isActive = isActive;

    const updated = await table.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a table permanently
// @route   DELETE /api/tables/:id
// @access  Private/Admin
const deleteTable = async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    const activeReservation = await Reservation.findOne({
      table: table._id,
      status: "confirmed",
    });
    if (activeReservation) {
      return res.status(409).json({
        message: "Cannot delete a table with active reservations. Deactivate it instead.",
      });
    }

    await table.deleteOne();
    res.json({ message: "Table deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTables,
  getAllTablesAdmin,
  getAvailableTables,
  createTable,
  updateTable,
  deleteTable,
};
