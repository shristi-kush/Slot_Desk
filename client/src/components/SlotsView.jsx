import { useEffect, useState } from "react";
import { createBooking, getSlots } from "../api.js";

function formatTimeRange(startsAt, endsAt) {
  const opts = { hour: "numeric", minute: "2-digit" };
  const start = new Intl.DateTimeFormat(undefined, opts).format(
    new Date(startsAt),
  );
  const end = new Intl.DateTimeFormat(undefined, opts).format(new Date(endsAt));
  return `${start} – ${end}`;
}

const emptyForm = { studentName: "", studentEmail: "" };

export default function SlotsView({ driveId, onBooked }) {
  const [slots, setSlots] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadSlots() {
    setStatus("loading");
    setError("");
    try {
      const data = await getSlots(driveId);
      setSlots(data);
      setStatus(data.length === 0 ? "empty" : "ready");
    } catch (err) {
      setSlots([]);
      setError(err.message || "Could not load slots");
      setStatus("error");
    }
  }

  useEffect(() => {
    loadSlots();
  }, [driveId]);

  function openBookForm(slotId) {
    setActiveSlotId(slotId);
    setForm(emptyForm);
    setFormError("");
  }

  async function handleBook(event) {
    event.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createBooking({
        driveId,
        slotId: activeSlotId,
        studentName: form.studentName,
        studentEmail: form.studentEmail,
      });
      setActiveSlotId(null);
      setForm(emptyForm);
      await loadSlots();
      onBooked?.();
    } catch (err) {
      setFormError(err.message || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading") {
    return <p className="state">Loading slots…</p>;
  }

  if (status === "error") {
    return (
      <div className="state state-error">
        <p>{error}</p>
        <button type="button" className="btn btn-primary" onClick={loadSlots}>
          Try again
        </button>
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="state">
        <p>No slots are listed for this drive yet.</p>
        <button type="button" className="btn btn-primary" onClick={loadSlots}>
          Refresh
        </button>
      </div>
    );
  }

  const openCount = slots.filter((slot) => slot.status === "open").length;

  return (
    <section>
      <h2 className="section-title">Interview slots</h2>
      <p className="section-copy">
        {openCount === 0
          ? "No open slots left for this drive."
          : `${openCount} open slot${openCount === 1 ? "" : "s"} available.`}
      </p>

      <ul className="list">
        {slots.map((slot) => (
          <li key={slot._id} className="list-item">
            <div className="item-head">
              <div>
                <p className="item-title">
                  {formatTimeRange(slot.startsAt, slot.endsAt)}
                </p>
                <p className="item-meta">{slot.room}</p>
              </div>
              <span
                className={
                  slot.status === "open" ? "status-open" : "status-booked"
                }
              >
                {slot.status === "open" ? "Open" : "Booked"}
              </span>
            </div>

            {slot.status === "open" && activeSlotId !== slot._id && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openBookForm(slot._id)}
              >
                Book this slot
              </button>
            )}

            {activeSlotId === slot._id && (
              <form className="form-grid" onSubmit={handleBook}>
                <label>
                  Student name
                  <input
                    required
                    value={form.studentName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        studentName: e.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  College email
                  <input
                    required
                    type="email"
                    value={form.studentEmail}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        studentEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                {formError && <p className="inline-error">{formError}</p>}
                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? "Booking…" : "Confirm booking"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={submitting}
                    onClick={() => setActiveSlotId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
