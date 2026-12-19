import { useEffect, useState } from "react";
import { cancelBooking, getBookings } from "../api.js";

function formatTimeRange(startsAt, endsAt) {
  if (!startsAt || !endsAt) return "Slot removed";
  const opts = { hour: "numeric", minute: "2-digit" };
  const start = new Intl.DateTimeFormat(undefined, opts).format(
    new Date(startsAt),
  );
  const end = new Intl.DateTimeFormat(undefined, opts).format(new Date(endsAt));
  return `${start} – ${end}`;
}

export default function BookingsView({ driveId, userEmail, onChanged }) {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingId, setPendingId] = useState(null);

  async function loadBookings() {
    setStatus("loading");
    setError("");
    setActionError("");
    try {
      const data = await getBookings(driveId);
      setBookings(data);
      setStatus(data.length === 0 ? "empty" : "ready");
    } catch (err) {
      setBookings([]);
      setError(err.message || "Could not load bookings");
      setStatus("error");
    }
  }

  useEffect(() => {
    loadBookings();
  }, [driveId]);

  async function handleCancel(id) {
    setActionError("");
    setPendingId(id);
    try {
      await cancelBooking(id);
      await loadBookings();
      onChanged?.();
    } catch (err) {
      setActionError(err.message || "Could not cancel booking");
    } finally {
      setPendingId(null);
    }
  }

  if (status === "loading") {
    return <p className="state">Loading bookings…</p>;
  }

  if (status === "error") {
    return (
      <div className="state state-error">
        <p>{error}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={loadBookings}
        >
          Try again
        </button>
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="state">
        <p>No bookings yet for this drive.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={loadBookings}
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <section>
      <h2 className="section-title">Bookings</h2>
      <p className="section-copy">
        You can cancel only your own booking. That frees the slot.
      </p>

      {actionError && <p className="inline-error">{actionError}</p>}

      <ul className="list">
        {bookings.map((booking) => {
          const isMine = booking.studentEmail === userEmail;
          return (
            <li key={booking._id} className="list-item">
              <div className="item-head">
                <div>
                  <p className="item-title">{booking.studentName}</p>
                  <p className="item-meta">{booking.studentEmail}</p>
                  <p className="item-meta">
                    {formatTimeRange(
                      booking.slot?.startsAt,
                      booking.slot?.endsAt,
                    )}
                    {booking.slot?.room ? ` · ${booking.slot.room}` : ""}
                    {isMine ? " · Your booking" : ""}
                  </p>
                </div>
                {isMine && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={pendingId === booking._id}
                    onClick={() => handleCancel(booking._id)}
                  >
                    {pendingId === booking._id ? "Cancelling…" : "Cancel"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
