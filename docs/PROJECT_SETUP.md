# Project Setup

## 1. Prerequisites

Install the following before setup:

- Node.js and npm. The repository does not pin a Node.js version; use a currently supported LTS version compatible with Create React App 5 and the backend dependencies.
- MySQL server.
- Git.
- A Google OAuth web client ID if Google sign-in is required.

Verify installations:

```bash
node --version
npm --version
mysql --version
```

## 2. Clone the repository

```bash
git clone https://github.com/dheerendra26/Event-Booking-System.git
cd Event-Booking-System
```

## 3. Configure MySQL

Create a database:

```sql
CREATE DATABASE event_booking;
```

Import the schema from the repository root:

```bash
mysql -u YOUR_DB_USER -p event_booking < event_booking_schema.sql
```

The SQL file creates the four application tables and inserts a sample administrator account. Do not use the sample administrator account in a production environment; remove or rotate it before exposing the application publicly.

## 4. Configure backend environment

Create `server/.env` based on `server/.env.example`:

```dotenv
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=event_booking
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
FRONTEND_URL=http://localhost:3000
```

Notes:
- `GOOGLE_CLIENT_ID` must match the Google OAuth client used by the frontend.
- `FRONTEND_URL` is used by the backend CORS configuration.
- `JWT_SECRET` must be a strong, private value. Do not use the fallback secret in `generateToken.js`.
- Keep `server/.env` out of version control.

## 5. Install and run the backend

Open a terminal:

```bash
cd server
npm install
npm run dev
```

The development script runs `nodemon api/index.js`.

For the normal start script:

```bash
npm start
```

The backend listens on `PORT`, defaulting to `4000`.

Test the wake-up endpoint:

```bash
curl http://localhost:4000/api/wake-up
```

Expected response:

```text
Backend awake and running!
```

## 6. Configure the frontend

From the repository root, create `.env` based on `.env.example`:

```dotenv
REACT_APP_BACKEND_URL=http://localhost:4000
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

`REACT_APP_BACKEND_URL` is the backend origin without the `/api` suffix. The frontend Axios client appends `/api`.

Create React App reads environment variables at startup. Restart the frontend development server after changing `.env`.

## 7. Install and run the frontend

Open another terminal at the repository root:

```bash
npm install
npm start
```

The root package uses Create React App. The development server normally opens at:

```text
http://localhost:3000
```

The root package also provides:

```bash
npm run build
npm test
```

`npm run build` creates the production frontend build. `npm test` starts the Create React App test runner.

## 8. Local development checklist

- [ ] MySQL is running.
- [ ] The `event_booking` database exists.
- [ ] `event_booking_schema.sql` has been imported.
- [ ] `server/.env` contains valid database credentials and a JWT secret.
- [ ] `server/.env` has the correct `FRONTEND_URL`.
- [ ] The backend starts without a database connection error.
- [ ] `GET /api/wake-up` responds.
- [ ] Root `.env` contains the backend URL and Google client ID.
- [ ] The frontend starts at port 3000.
- [ ] Browser network requests target the expected backend URL.

## 9. Troubleshooting

### Frontend cannot reach the backend
- Confirm the backend is running.
- Confirm `REACT_APP_BACKEND_URL` contains the correct origin and does not include `/api`.
- Confirm `FRONTEND_URL` in the backend matches the frontend origin.
- Restart the frontend after changing environment variables.

### MySQL connection fails
- Verify MySQL is running and listening on the configured port.
- Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
- Confirm the database and schema exist.
- Check backend logs for the connection error.

### Google sign-in fails
- Confirm both frontend and backend use the same Google client ID.
- Confirm the current frontend origin is authorized in Google OAuth settings.
- Confirm `GOOGLE_CLIENT_ID` is present in `server/.env`.
- Check that the Google credential is sent in the request body under `token`.
- Note the schema mismatch for Google-created users: the SQL schema currently requires `users.password`, but the Google insert writes `NULL`.

### Admin or user routes redirect unexpectedly
- Check the stored `user` object and its `role` in browser local storage.
- Check that the account's role in MySQL is correct.
- Remember that frontend guards are client-side navigation checks; backend endpoints have their own middleware rules.

## 10. Development limitations

The repository's root test script uses Create React App. The inspected `src/App.test.js` appears to be the default starter test and is not evidence of comprehensive application coverage. No backend test script was found in `server/package.json`.
