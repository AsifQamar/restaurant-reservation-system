# Maison Doré — Restaurant Reservation Management System

A full-stack MVC reservation system built with React, Node.js/Express, and MongoDB.
Customers book tables online; admins oversee every reservation and manage the
table inventory. Theme: cream, black and gold, built in vanilla CSS.

---

## 1. Folder Architecture

```
restaurant-reservation-system/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── models/                    # Mongoose schemas (M)
│   │   ├── User.js
│   │   ├── Table.js
│   │   └── Reservation.js
│   ├── controllers/                # Business logic (C)
│   │   ├── authController.js
│   │   ├── tableController.js
│   │   └── reservationController.js
│   ├── routes/                     # Express routers
│   │   ├── authRoutes.js
│   │   ├── tableRoutes.js
│   │   └── reservationRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification + role guard
│   │   ├── errorMiddleware.js      # Centralized error handling
│   │   └── validators.js           # express-validator rules
│   ├── utils/
│   │   └── generateToken.js
│   ├── seed/
│   │   └── seedTables.js           # Seeds a starter set of tables
│   ├── app.js                      # Express app (middleware + routes)
│   ├── server.js                   # Entry point (connects DB, starts server)
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/                    # Axios calls, one file per resource
│   │   │   ├── axios.js
│   │   │   ├── authApi.js
│   │   │   ├── tableApi.js
│   │   │   └── reservationApi.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state (V — the "app shell")
│   │   ├── components/             # Reusable UI (V)
│   │   │   ├── Navbar.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── ReservationCard.jsx
│   │   │   ├── TableCard.jsx
│   │   │   ├── Alert.jsx
│   │   │   └── Loader.jsx
│   │   ├── pages/                  # Route-level views (V)
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── NewReservation.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ManageTables.jsx
│   │   │   └── NotFound.jsx
│   │   ├── styles/                 # Vanilla CSS, one file per concern
│   │   │   ├── variables.css       # Cream / black / gold design tokens
│   │   │   ├── global.css
│   │   │   ├── navbar.css
│   │   │   ├── home.css
│   │   │   ├── auth.css
│   │   │   └── dashboard.css
│   │   ├── App.jsx                 # Route table
│   │   └── main.jsx                # React entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
└── README.md
```

The "MVC" mapping: **Models** are the Mongoose schemas, **Controllers** hold
all business logic (validation, conflict checks, responses), and **Views**
are the React pages/components. Routes are thin — they only wire an HTTP
verb + path to a controller function, with middleware for auth/validation.

---

## 2. VS Code Setup Commands

Open a terminal in VS Code (`` Ctrl+` ``) and run:

```bash
# 1. Open the project
code restaurant-reservation-system

# 2. Backend setup
cd backend
cp .env.example .env          # then edit .env with your MongoDB URI + JWT secret
npm install
npm run seed                  # seeds 8 starter tables into the database
npm run dev                   # starts the API on http://localhost:5000

# 3. Frontend setup (in a second terminal)
cd frontend
cp .env.example .env          # defaults to http://localhost:5000/api, edit if needed
npm install
npm run dev                   # starts the app on http://localhost:5173
```

Requires Node.js 18+ and a MongoDB instance (local `mongod`, or a free
MongoDB Atlas cluster — put its connection string in `backend/.env`).

### Creating an admin account

Self-registration always creates a `customer` account by design (so nobody
can grant themselves admin rights via the public API). To create an admin,
register normally, then flip the role directly in MongoDB:

```js
// in mongosh, or MongoDB Compass
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## 3. Reservation & Availability Logic

- Each restaurant table has a fixed `capacity`. A reservation is rejected
  with `400` if `guests > table.capacity`.
- Time is modeled as five fixed **time slots** per day (lunch/dinner
  service windows) rather than free-text time input. This makes "does this
  overlap with an existing booking?" a simple equality check instead of
  interval-overlap math, while still covering realistic seating turns.
- **Double-booking prevention has two layers:**
  1. *Application layer*: before creating/updating a reservation, the
     controller queries for any other `confirmed` reservation on the same
     `table` + `date` + `timeSlot` and rejects with `409 Conflict` if found.
  2. *Database layer*: a **partial unique index** on
     `(table, date, timeSlot)` — scoped to `status: "confirmed"` — is the
     final safety net against race conditions (e.g. two requests arriving
     at nearly the same time). If the index catches a duplicate, the
     centralized error handler turns Mongo's raw `E11000` error into the
     same friendly `409` message.
- Cancelling a reservation sets `status: "cancelled"` rather than deleting
  it, both for an audit trail and because the partial index only counts
  `confirmed` rows — so a cancelled slot is immediately bookable again.
- Past dates are rejected at creation time.
- `GET /api/tables/available?date=&timeSlot=&guests=` does the heavy
  lifting for the "New Reservation" screen: it excludes tables already
  confirmed-booked for that date/slot, and excludes tables too small for
  the party, so the customer only ever sees tables they can actually book.

---

## 4. Role-Based Access (Customer vs Admin)

- Every protected route runs through `authMiddleware.protect`, which
  verifies the JWT and attaches the fresh user document (not just the
  token's claims) to `req.user`.
- Admin-only routes additionally run `authMiddleware.adminOnly`.
- **Customer** can: create a reservation, view only their own
  reservations (`GET /reservations/my`), and cancel only their own
  (ownership is checked server-side, not just hidden in the UI).
- **Admin** can: view all reservations with optional `date`/`status`
  filters, update or cancel *any* reservation, and manage the table
  inventory (create/update/deactivate/delete).
- On the frontend, `PrivateRoute` and `AdminRoute` guard the relevant
  pages and redirect appropriately — but this is a UX convenience only;
  the real enforcement is server-side, since a customer could otherwise
  call the API directly.

---

## 5. Assumptions

- Single restaurant, single location, fixed service days (no per-day
  closing hours logic).
- Five fixed time slots per day, shared by every table.
- Table inventory is small and managed by admins rather than customers.
- A registered account is always a customer; admin accounts are
  provisioned out-of-band (see setup section above).
- "Update any reservation" for admins covers table/date/timeSlot/guests
  and reuses the same conflict-checking logic as customer creation.

---

## 6. Known Limitations

- No email/SMS notifications on booking or cancellation (explicitly out
  of scope per the assignment).
- No pagination on the admin reservations list — fine for a single
  restaurant's typical volume, but would need it at larger scale.
- Time slots are a fixed enum rather than admin-configurable operating
  hours.
- No password reset flow.

## 7. Areas for Improvement (with more time)

- Admin-configurable time slots / operating hours per day of week.
- A calendar/grid view of table occupancy for the admin dashboard.
- Waitlist support for fully booked slots.
- Automated tests (Jest + Supertest for the API, React Testing Library
  for the frontend) — the conflict-checking logic in particular deserves
  dedicated test coverage.
- Rate limiting and stronger input sanitization on public endpoints.

---

