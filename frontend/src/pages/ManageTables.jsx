import { useEffect, useState } from "react";
import { getAllTablesAdmin, createTable, updateTable, deleteTable } from "../api/tableApi";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import "../styles/dashboard.css";

const emptyForm = { tableNumber: "", capacity: "", location: "indoor" };

export default function ManageTables() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllTablesAdmin();
      setTables(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tables.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    setSuccess("");
    try {
      const created = await createTable({
        tableNumber: Number(form.tableNumber),
        capacity: Number(form.capacity),
        location: form.location,
      });
      setTables((prev) => [...prev, created].sort((a, b) => a.tableNumber - b.tableNumber));
      setForm(emptyForm);
      setSuccess(`Table ${created.tableNumber} added.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add this table.");
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (table) => {
    setBusyId(table._id);
    setError("");
    try {
      const updated = await updateTable(table._id, { isActive: !table.isActive });
      setTables((prev) => prev.map((t) => (t._id === table._id ? updated : t)));
    } catch (err) {
      setError(err.response?.data?.message || "Could not update this table.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (table) => {
    setBusyId(table._id);
    setError("");
    try {
      await deleteTable(table._id);
      setTables((prev) => prev.filter((t) => t._id !== table._id));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this table.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container dashboard">
      <span className="eyebrow">Admin</span>
      <h2>Manage Tables</h2>
      <div className="gold-divider">
        <div className="diamond" />
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <form className="booking-form card" onSubmit={handleCreate}>
        <h3>Add a Table</h3>
        <div className="booking-form-row">
          <label>
            Table Number
            <input
              type="number"
              min={1}
              required
              value={form.tableNumber}
              onChange={(e) => setForm({ ...form, tableNumber: e.target.value })}
            />
          </label>
          <label>
            Capacity
            <input
              type="number"
              min={1}
              required
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </label>
          <label>
            Location
            <select
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            >
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
              <option value="window">Window</option>
              <option value="private">Private</option>
            </select>
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={creating}>
          {creating ? "Adding…" : "Add Table"}
        </button>
      </form>

      {loading ? (
        <Loader label="Loading tables" />
      ) : (
        <div className="table-manage-grid">
          {tables.map((table) => (
            <div className="card table-manage-card" key={table._id}>
              <div className="table-manage-card-top">
                <h3>Table {table.tableNumber}</h3>
                {!table.isActive && <span className="inactive-badge">Inactive</span>}
              </div>
              <p style={{ margin: 0 }}>
                Seats {table.capacity} &middot; <span style={{ textTransform: "capitalize" }}>{table.location}</span>
              </p>
              <div className="reservation-actions">
                <button
                  className="btn btn-outline btn-sm"
                  disabled={busyId === table._id}
                  onClick={() => toggleActive(table)}
                >
                  {table.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  disabled={busyId === table._id}
                  onClick={() => handleDelete(table)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
