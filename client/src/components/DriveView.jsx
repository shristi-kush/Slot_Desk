function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function DriveView({ drive, onRefresh }) {
  return (
    <section>
      <h2 className="section-title">Active drive</h2>
      <p className="section-copy">
        Each student may hold one slot. A taken slot cannot be booked again
        until it is cancelled.
      </p>

      <div className="panel">
        <dl className="meta-row">
          <div>
            <dt>Company</dt>
            <dd>{drive.companyName}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{drive.roleTitle}</dd>
          </div>
          <div>
            <dt>Drive date</dt>
            <dd>{formatDate(drive.driveDate)}</dd>
          </div>
          <div>
            <dt>Open slots</dt>
            <dd>{drive.openSlots}</dd>
          </div>
          <div>
            <dt>Booked slots</dt>
            <dd>{drive.bookedSlots}</dd>
          </div>
        </dl>
      </div>

      <button type="button" className="btn btn-primary" onClick={onRefresh}>
        Refresh counts
      </button>
    </section>
  );
}
