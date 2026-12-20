# Fiesta — Event Booking System

## 1. Purpose

Fiesta is a full-stack event discovery and booking application. Visitors can browse events, view event information, register or sign in, and reserve seats. Authenticated users can view their bookings. Administrative users can create and manage events and inspect bookings associated with events they created.

The repository README describes the project as a React, Node.js, Express, and MySQL application. Although the README calls it “MERN”, the inspected implementation uses MySQL rather than MongoDB.

## 2. Main capabilities

### Visitor and user capabilities
- Browse and filter events by location, category, price range, search text, and date.
- Open an event detail page.
- Register and sign in using email and password.
- Sign in or register through Google Identity Services.
- Book an event for one or more people.
- Check whether a user has booked an event and view available-seat information.
- View personal bookings.
- Submit and read event reviews.

### Administrator capabilities
- Access the administrator area.
- Create events.
- View events and event summaries.
- Edit and delete events.
- View bookings for events created by the administrator.
- View attendee counts for an event.
- Create administrator users through the administrative UI (the UI route exists; the backend implementation should be checked before relying on its exact authorization semantics).

## 3. Technology stack

| Area | Technology observed |
|---|---|
| Frontend | React 19, JavaScript |
| Frontend tooling | Create React App / `react-scripts` 5 |
| Routing | `react-router-dom` 7 |
| HTTP client | Axios |
| UI and animation | Tailwind CSS utility classes/configuration, Framer Motion |
| Google sign-in | `@react-oauth/google` |
| Backend | Node.js, Express 5 |
| Database driver | `mysql2` |
| Database | MySQL |
| Authentication | JSON Web Tokens (`jsonwebtoken`) |
| Password hashing | `bcryptjs` |
| Google token verification | `google-auth-library` |
| Hosting documented by README | Netlify frontend, Render backend |

The repository contains a SQL schema file named `event_booking_schema.sql`. The backend uses parameterized SQL queries through `mysql2`; no ORM usage was found in the inspected runtime code.

## 4. Repository layout

```text
.
├── public/                     # Static frontend assets and SPA redirect file
├── src/
│   ├── api/                    # Axios API client and request functions
│   ├── components/             # Shared UI components
│   ├── context/                # React context, including authentication state
│   ├── images/                 # Frontend images
│   ├── pages/                  # Public and user pages
│   │   └── admin/              # Administrator pages
│   ├── routes/                 # Route definitions and client-side guards
│   └── utils/                  # Frontend utilities, including backend warm-up
├── server/
│   ├── api/                    # Express application entry point
│   ├── config/                 # MySQL connection and CORS origins
│   ├── controllers/            # Request handlers
│   ├── middlewares/            # JWT/admin checks and error handler
│   ├── models/                 # SQL query functions
│   ├── routes/                 # Express route modules
│   └── utils/                  # JWT generation
├── event_booking_schema.sql    # MySQL table definitions and seed administrator
├── .env.example                # Frontend environment template
└── package.json                # Frontend package manifest
```

## 5. Application entry points

- Frontend: `src/index.js` (Create React App entry point) and `src/App.js`.
- Backend: `server/api/index.js`.
- Database schema: `event_booking_schema.sql`.

`src/App.js` mounts the authentication context and React Router, renders the navigation and footer, and calls `warmUpBackend()` when the application mounts. The warm-up request targets the backend `/api/wake-up` endpoint.

## 6. High-level user journeys

### Booking
1. A visitor opens the event listing.
2. The frontend requests event data from the Express API.
3. The user signs in or registers.
4. The user selects an event and a seat quantity.
5. The frontend submits a booking request.
6. The backend inserts a booking row associated with the authenticated user.
7. The user can retrieve their bookings from the personal bookings endpoint.

### Event administration
1. An administrator signs in.
2. The frontend administrator route guard checks the locally stored user role.
3. The administrator creates or edits event information.
4. The backend stores event data in MySQL.
5. The administrator can query bookings for events created by their user ID.

## 7. Important implementation boundaries

- Frontend route guards are navigation/UI controls. Backend authorization must independently protect every privileged operation.
- The README describes seat validation and automatic seat updates. The inspected booking controller/model inserts a booking row, while available seats are calculated from event capacity minus the sum of booking quantities. The booking insert itself does not visibly perform an atomic capacity check.
- The schema defines a `reviews` table and the API exposes review creation and retrieval. The inspected review controller does not enforce the README's stated rule that only attendees may review after an event has ended.
- The README documents Netlify and Render hosting. The repository does not contain a verified deployment manifest for either provider in the inspected root paths.

## 8. Source of truth

When this document conflicts with marketing text or an older README description, prefer the implementation in `src/`, `server/`, and `event_booking_schema.sql`. Re-check the source before changing endpoint behavior, schema assumptions, authentication, or deployment settings.
