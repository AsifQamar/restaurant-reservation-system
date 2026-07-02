// Displays a single reservation. When `isAdmin` is true it also shows the
// guest's name/email and exposes admin-only controls via the actions slot.
export default function ReservationCard({ reservation, isAdmin = false, actions }) {
  const { table, date, timeSlot, guests, status, user } = reservation;

  return (
    <div className="card reservation-card">
      <div className="reservation-card-top">
        <div>
          <span className="eyebrow">Table {table?.tableNumber}</span>
          <h3>{formatDate(date)}</h3>
        </div>
        <span className={`status-badge status-${status}`}>{status}</span>
      </div>

      <div className="reservation-meta">
        <div>
          <span className="meta-label">Time</span>
          <span>{timeSlot}</span>
        </div>
        <div>
          <span className="meta-label">Guests</span>
          <span>{guests}</span>
        </div>
        <div>
          <span className="meta-label">Location</span>
          <span style={{ textTransform: "capitalize" }}>{table?.location}</span>
        </div>
        {isAdmin && user && (
          <div>
            <span className="meta-label">Guest</span>
            <span>
              {user.name} &middot; {user.email}
            </span>
          </div>
        )}
      </div>

      {actions && <div className="reservation-actions">{actions}</div>}
    </div>
  );
}

function formatDate(iso) {
  const [y, m, d] = iso.split("-");
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" });
}
