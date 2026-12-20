# Environment Variables

## 1. Overview

The repository has two environment templates:

- `.env.example` — frontend variables.
- `server/.env.example` — backend variables.

Create local `.env` files from these templates. Do not commit actual `.env` files or secret values.

## 2. Frontend variables

File: `.env`

| Variable | Required | Purpose | Example |
|---|---|---|---|
| `REACT_APP_BACKEND_URL` | Yes | Backend origin used by the Axios client and warm-up request | `http://localhost:4000` |
| `REACT_APP_GOOGLE_CLIENT_ID` | When Google sign-in is enabled | Google OAuth client ID used by the frontend | `your-client-id.apps.googleusercontent.com` |

Example:

```dotenv
REACT_APP_BACKEND_URL=http://localhost:4000
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

### Frontend environment notes

- Create React App exposes variables prefixed with `REACT_APP_` to frontend code.
- These values are embedded into the client build and must not contain secrets.
- `REACT_APP_BACKEND_URL` should not end with `/api`, because `src/api/eventAPI.js` appends `/api`.
- Restart the frontend development server after editing `.env`.
- Rebuild and redeploy the frontend after changing production environment variables.

## 3. Backend variables

File: `server/.env`

| Variable | Required | Purpose | Example |
|---|---|---|---|
| `PORT` | No (defaults to `4000`) | HTTP port for the Express server | `4000` |
| `DB_HOST` | Yes | MySQL hostname | `localhost` |
| `DB_PORT` | Yes | MySQL port | `3306` |
| `DB_USER` | Yes | MySQL username | `event_app` |
| `DB_PASSWORD` | Yes | MySQL password | `replace-me` |
| `DB_NAME` | Yes | MySQL database name | `event_booking` |
| `JWT_SECRET` | Yes | Secret used to sign and verify application JWTs | Long random secret |
| `GOOGLE_CLIENT_ID` | When Google sign-in is enabled | Expected audience for Google ID token verification | Google OAuth client ID |
| `FRONTEND_URL` | Yes for browser access | Allowed frontend origin used by CORS | `http://localhost:3000` |

Example:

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

## 4. Variable usage in source

| Variable | Source usage |
|---|---|
| `PORT` | `server/api/index.js` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `server/config/dbConnection.js` |
| `JWT_SECRET` | `server/utils/generateToken.js` and `server/middlewares/authMiddleware.js` |
| `GOOGLE_CLIENT_ID` | `server/controllers/userController.js` |
| `FRONTEND_URL` | `server/config/origins.js` |
| `REACT_APP_BACKEND_URL` | `src/api/eventAPI.js`, `src/utils/coldStarts.js` |
| `REACT_APP_GOOGLE_CLIENT_ID` | Frontend Google OAuth integration |

## 5. Security requirements

- Never commit `.env` files.
- Never put database passwords or JWT secrets in frontend variables.
- Use a unique, high-entropy `JWT_SECRET` in every environment.
- Do not reuse local or demo credentials in production.
- Restrict database credentials to the minimum required permissions.
- Rotate credentials if they are accidentally exposed.
- Use the hosting provider's secret/environment-variable manager for deployed services.
- Avoid printing secrets in logs or error responses.

**Important source issue:** `generateToken.js` currently falls back to the literal value `"secret"` if `JWT_SECRET` is absent. Production configuration must not rely on this fallback. The application should be changed to fail fast when the secret is missing.

## 6. Common configuration mistakes

| Symptom | Likely cause |
|---|---|
| Frontend requests an incorrect URL | `REACT_APP_BACKEND_URL` is wrong or includes an extra `/api` |
| Browser reports CORS failure | `FRONTEND_URL` does not exactly match the browser's frontend origin |
| JWT signing or verification fails | Missing or different `JWT_SECRET` values across backend instances |
| Google login returns invalid token | Frontend/backend client IDs do not match or OAuth origin is not authorized |
| Backend cannot connect to MySQL | One or more `DB_*` values are incorrect, or network access is blocked |
| Updated frontend env value has no effect | CRA server/build was not restarted/rebuilt |
