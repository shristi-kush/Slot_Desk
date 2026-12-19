import { useEffect, useState } from "react";
import { getActiveDrive, getMe, getToken, setToken } from "./api.js";
import BookingsView from "./components/BookingsView.jsx";
import DriveView from "./components/DriveView.jsx";
import LoginView from "./components/LoginView.jsx";
import SlotsView from "./components/SlotsView.jsx";

const TABS = [
  { id: "drive", label: "Drive" },
  { id: "slots", label: "Slots" },
  { id: "bookings", label: "Bookings" },
];

export default function App() {
  const [tab, setTab] = useState("drive");
  const [drive, setDrive] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [session, setSession] = useState({ status: "checking", user: null });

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
    if (!getToken()) {
      setSession({ status: "signedOut", user: null });
      return;
    }

    getMe()
      .then((data) => setSession({ status: "ready", user: data.user }))
      .catch(() => {
        setToken(null);
        setSession({ status: "signedOut", user: null });
      });
  }, []);

  useEffect(() => {
    if (session.status === "ready") {
      loadDrive();
    }
  }, [session.status]);

  function handleSignedIn({ token, user }) {
    setToken(token);
    setSession({ status: "ready", user });
  }

  function signOut() {
    setToken(null);
    setSession({ status: "signedOut", user: null });
    setDrive(null);
    setTab("drive");
    setStatus("idle");
    setError("");
  }

  return (
    <div className="app">
      <header className="header-row">
        <div>
          <h1 className="brand">SlotDesk</h1>
          <p className="tagline">
            Book one interview slot for the active campus drive.
          </p>
        </div>
        {session.user && (
          <div className="session">
            <p>{session.user.name}</p>
            <button type="button" className="link-btn" onClick={signOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {session.status === "checking" && (
        <p className="state">Checking your session…</p>
      )}

      {session.status === "signedOut" && (
        <LoginView onSuccess={handleSignedIn} />
      )}

      {session.status === "ready" && (
        <>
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
              <button
                type="button"
                className="btn btn-primary"
                onClick={loadDrive}
              >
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
                <SlotsView
                  driveId={drive._id}
                  user={session.user}
                  onBooked={loadDrive}
                />
              )}
              {tab === "bookings" && (
                <BookingsView
                  driveId={drive._id}
                  userEmail={session.user.email}
                  onChanged={loadDrive}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
