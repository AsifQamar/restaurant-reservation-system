import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAvailableTables } from "../api/tableApi";
import { createReservation } from "../api/reservationApi";
import TableCard from "../components/TableCard";
import Alert from "../components/Alert";
import "../styles/dashboard.css";

const TIME_SLOTS = [
  "12:00-13:30",
  "13:30-15:00",
  "18:00-19:30",
  "19:30-21:00",
  "21:00-22:30",
];

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function NewReservation() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ date: todayISO(), timeSlot: TIME_SLOTS[2], guests: 2 });
  const [tables, setTables] = useState(null); // null = not searched yet
  const [selectedTable, setSelectedTable] = useState(null);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setTables(null);
    setSelectedTable(null);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setSearching(true);
    setSelectedTable(null);
    try {
      const data = await getAvailableTables({
        date: form.date,
        timeSlot: form.timeSlot,
        guests: form.guests,
      });
      setTables(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not search for available tables.");
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = async () => {
    if (!selectedTable) return;
    setSubmitting(true);
    setError("");
    try {
      await createReservation({
        table: selectedTable._id,
        date: form.date,
        timeSlot: form.timeSlot,
        guests: Number(form.guests),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create the reservation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container dashboard">
      <span className="eyebrow">Book a table</span>
      <h2>New Reservation</h2>
      <div className="gold-divider">
        <div className="diamond" />
      </div>

      <Alert type="error">{error}</Alert>

      <form className="booking-form card" onSubmit={handleSearch}>
        <div className="booking-form-row">
          <label>
            Date
            <input
              type="date"
              name="date"
              min={todayISO()}
              value={form.date}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Time Slot
            <select name="timeSlot" value={form.timeSlot} onChange={handleChange}>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <label>
            Guests
            <input
              type="number"
              name="guests"
              min={1}
              max={20}
              value={form.guests}
              onChange={handleChange}
              required
            />
          </label>
        </div>
        <button type="submit" className="btn btn-outline" disabled={searching}>
          {searching ? "Searching…" : "Find Available Tables"}
        </button>
      </form>

      {tables !== null && (
        <div className="table-results">
          <h3 className="group-title">
            {tables.length ? `${tables.length} table(s) available` : "No tables available"}
          </h3>

          {tables.length === 0 ? (
            <p>Try a different date, time slot, or a smaller party size.</p>
          ) : (
            <div className="table-grid">
              {tables.map((table) => (
                <TableCard
                  key={table._id}
                  table={table}
                  selected={selectedTable?._id === table._id}
                  onSelect={setSelectedTable}
                />
              ))}
            </div>
          )}

          {selectedTable && (
            <button
              className="btn btn-primary confirm-btn"
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting
                ? "Confirming…"
                : `Confirm Table ${selectedTable.tableNumber} for ${form.guests} guest(s)`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
