import { useEffect, useState } from "react";
import {
  getAllReservations,
  adminCancelReservation,
  updateReservation,
} from "../api/reservationApi";
import { getTables } from "../api/tableApi";
import ReservationCard from "../components/ReservationCard";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import "../styles/dashboard.css";

const TIME_SLOTS = [
  "12:00-13:30",
  "13:30-15:00",
  "18:00-19:30",
  "19:30-21:00",
  "21:00-22:30",
];

export default function AdminDashboard() {
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;
      const [resData, tableData] = await Promise.all([getAllReservations(params), getTables()]);
      setReservations(resData);
      setTables(tableData);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load reservations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateFilter, statusFilter]);

  const handleCancel = async (id) => {
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      await adminCancelReservation(id);
      setReservations((prev) => prev.map((r) => (r._id === id ? { ...r, status: "cancelled" } : r)));
      setSuccess("Reservation cancelled.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel this reservation.");
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (reservation) => {
    setEditingId(reservation._id);
    setEditForm({
      table: reservation.table._id,
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      guests: reservation.guests,
    });
    setError("");
    setSuccess("");
  };

  const saveEdit = async (id) => {
    setBusyId(id);
    setError("");
    try {
      const updated = await updateReservation(id, {
        ...editForm,
        guests: Number(editForm.guests),
      });
      setReservations((prev) => prev.map((r) => (r._id === id ? updated : r)));
      setSuccess("Reservation updated.");
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update this reservation.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container dashboard">
      <span className="eyebrow">Admin</span>
      <h2>All Reservations</h2>
      <div className="gold-divider">
        <div className="diamond" />
      </div>

      <div className="filter-bar">
        <label>
          Filter by date
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </label>
        <label>
          Filter by status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        {(dateFilter || statusFilter) && (
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              setDateFilter("");
              setStatusFilter("");
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      {loading ? (
        <Loader label="Loading reservations" />
      ) : reservations.length === 0 ? (
        <div className="empty-state card">
          <h3>No reservations found</h3>
          <p>Try adjusting the filters above.</p>
        </div>
      ) : (
        <div className="reservation-grid">
          {reservations.map((r) =>
            editingId === r._id ? (
              <div className="card reservation-card" key={r._id}>
                <h3>Edit Reservation</h3>
                <label>
                  Table
                  <select
                    value={editForm.table}
                    onChange={(e) => setEditForm({ ...editForm, table: e.target.value })}
                  >
                    {tables.map((t) => (
                      <option key={t._id} value={t._id}>
                        Table {t.tableNumber} (seats {t.capacity})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  />
                </label>
                <label>
                  Time Slot
                  <select
                    value={editForm.timeSlot}
                    onChange={(e) => setEditForm({ ...editForm, timeSlot: e.target.value })}
                  >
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
                    min={1}
                    value={editForm.guests}
                    onChange={(e) => setEditForm({ ...editForm, guests: e.target.value })}
                  />
                </label>
                <div className="reservation-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busyId === r._id}
                    onClick={() => saveEdit(r._id)}
                  >
                    {busyId === r._id ? "Saving…" : "Save Changes"}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <ReservationCard
                key={r._id}
                reservation={r}
                isAdmin
                actions={
                  r.status === "confirmed" && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(r)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={busyId === r._id}
                        onClick={() => handleCancel(r._id)}
                      >
                        {busyId === r._id ? "Cancelling…" : "Cancel"}
                      </button>
                    </>
                  )
                }
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
