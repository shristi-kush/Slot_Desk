# SlotDesk

**Campus placement interview slot booking** — a full-stack MERN app for a placement desk.

Students often claim the same interview time over chat, or hold more than one slot. SlotDesk gives the desk a simple UI and API where:

1. A slot can be booked only once  
2. One student email can hold only one slot per drive  

Both rules are enforced in MongoDB (conditional update + unique indexes), not only in the UI.

**Repository:** [https://github.com/shristi-kush/Slot_Desk](https://github.com/shristi-kush/Slot_Desk)

---

## Problem

During campus drives, interview slots get double-booked when coordination happens in chat. SlotDesk records bookings against fixed time slots so the desk can see what is open, who holds a slot, and cancel when needed.

## Features

- View the active drive (company, role, date, open/booked counts)
- List interview slots with room and time
- Book an open slot with student name and college email
- Cancel a booking to free the slot for someone else
- Register and sign in with a college email and password
- Book and cancel only as the signed-in student
- Reject double-booking of the same slot (`409 Conflict`)
- Reject a second slot for the same student on the same drive (`409 Conflict`)
- Validate request bodies with Zod (`400` for bad input)
- Loading, empty, and error states on every main view
- Seed script for a demo drive with eight slots
- Automated API tests for the booking conflict paths

## Screenshots

### Sign in

College email and password, with the seeded demo account shown under the form.

![Sign in](docs/login.png)

### Drive overview

Active drive summary with open and booked counts after sign-in.

![Drive overview](docs/drive.png)

### Interview slots

Open slots booked as the signed-in student.

![Interview slots](docs/slots.png)

### Bookings

Your booking, with cancel available only on your own row.

![Bookings](docs/bookings.png)

## Technologies

| Layer | Stack |
| --- | --- |
| Database | MongoDB + Mongoose |
| Backend | Node.js, Express.js |
| Validation | Zod |
| Frontend | React.js (Vite) |
| Tests | Node test runner, Supertest, mongodb-memory-server |

## Application architecture

```
SlotDesk/
├── client/                 React UI (Drive, Slots, Bookings)
├── server/
│   └── src/
│       ├── models/         Drive, Slot, Booking, User
│       ├── routes/         /api/auth, /api/drives, /api/slots, /api/bookings
│       ├── controllers/    Book / cancel business rules
│       ├── validators/     Zod schemas at the route boundary
│       ├── middleware/     validate + central error handler
│       └── tests/          Booking conflict and validation tests
├── docs/                   Screenshots
├── DESIGN.md               UI tokens
└── README.md
```

```text
Browser (React)  →  Express API  →  MongoDB
                      ↑
                 Zod validate
                 JWT on book / cancel
                 Error middleware (400 / 401 / 403 / 404 / 409)
```

### Booking rules (core design)

1. **One booking per slot** — `findOneAndUpdate({ status: "open" })` sets the slot to `booked`. If another request already took it, the update matches nothing and the API returns `409`.
2. **One slot per student per drive** — unique compound index on `{ drive, studentEmail }`. A second booking for that email fails with Mongo duplicate key `11000`, the slot is rolled back to `open`, and the API returns `409`.

Cancel deletes the booking and sets the slot back to `open`, so the same student can book again.

### Main API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a student account |
| `POST` | `/api/auth/login` | Sign in, returns a token |
| `GET` | `/api/auth/me` | Current student (requires token) |
| `GET` | `/api/drives/active` | Active drive + slot counts |
| `GET` | `/api/slots?driveId=` | List slots |
| `GET` | `/api/bookings?driveId=` | List bookings |
| `POST` | `/api/bookings` | Book a slot as the signed-in student |
| `DELETE` | `/api/bookings/:id` | Cancel your own booking |

---

## Setup and installation

### Prerequisites

- Node.js 20+
- MongoDB running locally, **or** a MongoDB Atlas connection string

### 1. Clone and install

```bash
git clone https://github.com/shristi-kush/Slot_Desk.git
cd Slot_Desk

cd server
npm install
cp .env.example .env

cd ../client
npm install
```

### 2. Configure environment

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/slotdesk
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-string
```

For Atlas, set `MONGO_URI` to your `mongodb+srv://...` URI.

### 3. Seed sample data

```bash
cd server
npm run seed
```

Creates one active drive (**Northwind Labs** — Software Engineer Intern) with **eight** open slots, and one demo student: `asha@college.edu` / `campus123`. Re-running the seed clears existing accounts and bookings.

---

## How to run

**Terminal 1 — API**

```bash
cd server
npm run dev
```

**Terminal 2 — UI**

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Suggested demo flow

1. Sign in with the seeded account, or create a new one  
2. Open **Drive** — confirm company, role, and 8 open slots  
3. Open **Slots** — confirm a slot; it is booked as the signed-in student  
4. Open **Bookings** — cancel your own booking to free the slot  
5. Try booking the same slot again, or a second slot on the same account — UI shows the API `409` message  

### Tests

```bash
cd server
npm test
```

Covers: register, login, signed-out book (`401`), book as the signed-in student, double-book slot (`409`), same student second slot (`409`), short password (`400`), cancel and rebook, cancel someone else's booking (`403`), active drive summary.

---

## AI development experience (Code0)

During development I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) for understanding, API drafting, UI states, testing, and database seeding. Each suggestion was treated as a draft: I verified indexes, status codes, and tests myself before keeping the change.

### 1. Application understanding — data model and booking rules

- **Task:** Review the Drive / Slot / Booking model design and how “one slot” and “one booking per student” should be enforced.
- **How Code0 helped:** Clarified keeping `status` on Slot and student fields on Booking, and using both a conditional update and a unique index instead of only UI checks.
- **Independently verified:** Unique index on `Booking.slot` and compound unique on `{ drive, studentEmail }` in `server/src/models/Booking.js`; cancel deletes the booking so the email can book again.
- **Outcome:** Models match the two business rules with unique indexes.

### 2. API creation — book handler

- **Task:** Draft `POST /api/bookings` (conditional slot update, create booking, conflict mapping).
- **How Code0 helped:** Suggested `findOneAndUpdate` with `{ status: "open" }` and mapping duplicate-key errors to `409`.
- **Independently verified:** `npm test` — second book on same slot → `409`; same email on second slot → `409` with slot rolled back to `open`.
- **Outcome:** Book/cancel paths in `bookingController.js` with central error middleware for Zod `400` and conflict `409`.

### 3. Component development — Slots view states

- **Task:** Shape the Slots UI: list, book form, loading / empty / error, and API conflict messages.
- **How Code0 helped:** Kept a single list with an inline book form and explicit empty/error copy instead of nested card layouts.
- **Independently verified:** Loading text, empty copy, and that a `409` message from the API appears under the form.
- **Outcome:** `SlotsView.jsx` follows `DESIGN.md` and surfaces real API errors to the user.

### 4. Testing and debugging — conflict paths

- **Task:** Write Supertest cases for book, double-book slot, double-book student, invalid email, and cancel.
- **How Code0 helped:** Suggested asserting both HTTP status and that the second slot remains `open` after a student-email conflict.
- **Independently verified:** `npm test` — booking conflict cases in `server/src/tests/bookings.test.js`, plus auth cases in `auth.test.js`.
- **Outcome:** Conflict and validation rules are covered by automated tests, not only manual clicks.

### 5. Database integration — seed script

- **Task:** Draft a seed that creates one active drive and a morning/afternoon block of rooms.
- **How Code0 helped:** Structured `insertMany` for slots tied to one drive id.
- **Independently verified:** `npm run seed` and `GET /api/drives/active` return open slot counts.
- **Outcome:** First UI load is not empty; the demo path is repeatable.

---

## Known limitations

- One student role; there is no separate desk-admin account
- One active drive at a time (created by the seed script)
- No waitlist or reschedule flow
- No email notifications

## Author

Built as a MERN technical assignment demonstrating full-stack structure, validation, conflict handling, testing, and documented use of Code0.
