import { useEffect, useState } from "react";
import { getActiveDrive } from "./api.js";
import BookingsView from "./components/BookingsView.jsx";
import DriveView from "./components/DriveView.jsx";
import SlotsView from "./components/SlotsView.jsx";

const TABS = [
  { id: "drive", label: "Drive" },
  { id: "slots", label: "Slots" },
  { id: "bookings", label: "Bookings" },
];

export default function App() {
  const [tab, setTab] = useState("drive");
  const [drive, setDrive] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  async function loadDrive() {
    setStatus("loading");
    setError("");
    try {
      const data = await getActiveDrive();
      setDrive(data);
      setStatus("ready");
    } catch (err) {
      setDrive(null);
      setError(err.message || "Could not load the active drive");
      setStatus("error");
    }
  }

  useEffect(() => {
    loadDrive();
  }, []);

  return (
    <div className="app">
      <header>
        <h1 className="brand">SlotDesk</h1>
        <p className="tagline">
          Book one interview slot for the active campus drive.
        </p>
      </header>

      <nav className="nav" aria-label="Primary">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {status === "loading" && (
        <p className="state">Loading the active drive…</p>
      )}

      {status === "error" && (
        <div className="state state-error">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={loadDrive}>
            Try again
          </button>
        </div>
      )}

      {status === "ready" && drive && (
        <>
          {tab === "drive" && (
            <DriveView drive={drive} onRefresh={loadDrive} />
          )}
          {tab === "slots" && (
            <SlotsView driveId={drive._id} onBooked={loadDrive} />
          )}
          {tab === "bookings" && (
            <BookingsView driveId={drive._id} onChanged={loadDrive} />
          )}
        </>
      )}
    </div>
  );
}
