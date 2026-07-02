export default function TableCard({ table, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`table-card ${selected ? "table-card-selected" : ""}`}
      onClick={() => onSelect(table)}
    >
      <span className="table-number">Table {table.tableNumber}</span>
      <span className="table-capacity">Seats {table.capacity}</span>
      <span className="table-location">{table.location}</span>
    </button>
  );
}
