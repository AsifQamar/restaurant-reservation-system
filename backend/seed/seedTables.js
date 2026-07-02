// Seeds a fixed set of tables so the app is usable immediately after setup.
// Run with: npm run seed  (from the backend/ folder, after MONGO_URI is set)
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Table = require("../models/Table");

const tables = [
  { tableNumber: 1, capacity: 2, location: "window" },
  { tableNumber: 2, capacity: 2, location: "indoor" },
  { tableNumber: 3, capacity: 4, location: "indoor" },
  { tableNumber: 4, capacity: 4, location: "indoor" },
  { tableNumber: 5, capacity: 4, location: "outdoor" },
  { tableNumber: 6, capacity: 6, location: "private" },
  { tableNumber: 7, capacity: 6, location: "indoor" },
  { tableNumber: 8, capacity: 8, location: "private" },
];

const run = async () => {
  await connectDB();
  await Table.deleteMany();
  await Table.insertMany(tables);
  console.log(`Seeded ${tables.length} tables`);
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
