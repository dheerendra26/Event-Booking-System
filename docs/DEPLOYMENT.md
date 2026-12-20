# Deployment Guide

## 1. Deployment overview

The repository README identifies the following hosting arrangement:

| Component | Provider documented by README |
|---|---|
| React frontend | Netlify |
| Express backend | Render |
| Relational database | MySQL (specific provider not identified) |

The README also lists a live frontend URL. The repository does not include a verified `netlify.toml`, `render.yaml`, or infrastructure-as-code configuration in the inspected paths. Therefore, the instructions below describe the configuration implied by the source code and common provider settings; verify actual dashboard settings before applying them.

## 2. Frontend deployment (Netlify)

### Build settings

| Setting | Value |
|---|---|
| Base directory | Repository root |
| Build command | `npm run build` |
| Publish directory | `build` |

The frontend is a Create React App project. The `build` directory is the standard CRA output.

### Required environment variables

Configure these in the Netlify site environment:

```dotenv
REACT_APP_BACKEND_URL=https://YOUR_BACKEND_HOST
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

`REACT_APP_BACKEND_URL` should be the backend origin only. The frontend appends `/api`.

### SPA routing

The repository contains `public/_redirects` with a catch-all rewrite to `/index.html`. This supports React Router routes when a visitor opens a nested frontend path directly.

### Deploy

1. Connect the GitHub repository to Netlify.
2. Set the build command and publish directory above.
3. Add the frontend environment variables.
4. Trigger a deploy.
5. Open the deployed site and verify the home page and a nested route.
6. Check browser network requests to confirm that API calls use the deployed backend URL.

## 3. Backend deployment (Render)

### Service configuration

The backend package is in `server/`. Its start command is:

```bash
npm start
```

The package script runs:

```bash
node api/index.js
```

Configure the Render service to use the `server` directory as its root directory if the dashboard supports a root directory setting. Otherwise configure the build/start commands to run from `server/`.

Suggested settings:

| Setting | Value |
|---|---|
| Runtime | Node |
| Root directory | `server` |
| Build command | `npm install` |
| Start command | `npm start` |

The backend reads the port from `PORT` and falls back to `4000`.

### Required environment variables

```dotenv
PORT=10000
DB_HOST=YOUR_MYSQL_HOST
DB_PORT=YOUR_MYSQL_PORT
DB_USER=YOUR_MYSQL_USER
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=YOUR_MYSQL_DATABASE
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
FRONTEND_URL=https://YOUR_FRONTEND_DOMAIN
```

Use the port assigned by the hosting platform if it provides one; do not hardcode a platform port in application source.

### Backend health check

The application exposes:

```text
GET /api/wake-up
```

Expected response:

```text
Backend awake and running!
```

This endpoint confirms that the Express process responds, but it does not verify MySQL connectivity. A production health check should also account for database readiness.

## 4. MySQL deployment

The database host is not identified in the repository. Use a managed MySQL service or another reachable MySQL instance.

1. Create a database.
2. Create a database user with only the permissions required by the application.
3. Allow network access from the backend service.
4. Import `event_booking_schema.sql`.
5. Set the backend `DB_*` variables.
6. Verify connectivity from backend logs.

The current database connection enables SSL with `rejectUnauthorized: false`. This encrypts the connection but does not perform normal certificate verification. Confirm the database provider's recommended TLS configuration before production use.

## 5. Google OAuth configuration

Configure the Google OAuth client to allow the deployed frontend origin. Set the same client ID in:
- Netlify: `REACT_APP_GOOGLE_CLIENT_ID`
- Render: `GOOGLE_CLIENT_ID`

The backend verifies the Google ID token using this client ID as the expected audience.

## 6. CORS configuration

The backend's `server/config/origins.js` exports an array containing `process.env.FRONTEND_URL`. Set it to the exact deployed frontend origin, including the scheme and without an API path.

For example:

```dotenv
FRONTEND_URL=https://your-site.netlify.app
```

If the frontend uses a custom domain, configure that domain instead. Confirm preflight and API requests in browser developer tools after deployment.

## 7. Deployment verification

After deployment, verify:

- [ ] Frontend loads over HTTPS.
- [ ] Direct navigation to `/events`, `/login`, and an event detail URL works.
- [ ] Frontend API requests target the deployed backend.
- [ ] Backend `/api/wake-up` responds.
- [ ] Backend logs show a successful MySQL connection.
- [ ] Event list and event detail requests work.
- [ ] Email/password registration and login work.
- [ ] Google sign-in works, if enabled.
- [ ] Booking creation and personal booking retrieval work.
- [ ] Admin-only screens and endpoints enforce authorization.
- [ ] Review creation and retrieval work.
- [ ] No secret values appear in browser bundles, repository files, or logs.

## 8. Production blockers to resolve

Do not treat a successful deployment as proof that the application is production-safe. At minimum, address the following source-level issues before handling real bookings:

1. Protect event update and delete endpoints and enforce event ownership.
2. Protect booking cancellation and derive the user identity from the verified JWT.
3. Do not allow public registration to assign privileged roles.
4. Enforce capacity atomically during booking, preferably with a transaction and appropriate locking/conditional update.
5. Validate seat quantity, event IDs, review ratings, and other input on the server.
6. Resolve the Google-user password/schema mismatch.
7. Remove the JWT fallback secret and fail startup when `JWT_SECRET` is missing.
8. Replace the single MySQL connection with a managed connection pool and add robust connection/error handling.
9. Review the error-handler registration order.
10. Remove or rotate the demo administrator account before production.
