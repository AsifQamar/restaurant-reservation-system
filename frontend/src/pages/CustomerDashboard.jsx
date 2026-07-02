import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyReservations, cancelMyReservation } from "../api/reservationApi";
import ReservationCard from "../components/ReservationCard";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import "../styles/dashboard.css";

export default function CustomerDashboard() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getMyReservations();
      setReservations(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your reservations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    setCancellingId(id);
    setError("");
    try {
      await cancelMyReservation(id);
      setReservations((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: "cancelled" } : r))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel this reservation.");
    } finally {
      setCancellingId(null);
    }
  };

  const upcoming = reservations.filter((r) => r.status === "confirmed");
  const past = reservations.filter((r) => r.status === "cancelled");

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow">Your account</span>
          <h2>My Reservations</h2>
        </div>
        <Link to="/new-reservation" className="btn btn-primary">
          New Reservation
        </Link>
      </div>

      <Alert type="error">{error}</Alert>

      {loading ? (
        <Loader label="Loading your reservations" />
      ) : reservations.length === 0 ? (
        <div className="empty-state card">
          <h3>No reservations yet</h3>
          <p>When you book a table, it will show up here.</p>
          <Link to="/new-reservation" className="btn btn-outline">
            Reserve a Table
          </Link>
        </div>
      ) : (
        <>
          <h3 className="group-title">Confirmed ({upcoming.length})</h3>
          <div className="reservation-grid">
            {upcoming.map((r) => (
              <ReservationCard
                key={r._id}
                reservation={r}
                actions={
                  <button
                    className="btn btn-danger btn-sm"
                    disabled={cancellingId === r._id}
                    onClick={() => handleCancel(r._id)}
                  >
                    {cancellingId === r._id ? "Cancelling…" : "Cancel Reservation"}
                  </button>
                }
              />
            ))}
          </div>

          {past.length > 0 && (
            <>
              <h3 className="group-title">Cancelled ({past.length})</h3>
              <div className="reservation-grid">
                {past.map((r) => (
                  <ReservationCard key={r._id} reservation={r} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
