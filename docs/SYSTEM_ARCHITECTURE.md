# System Architecture

## 1. Architectural style

Fiesta uses a conventional client–server architecture:

- A React single-page application provides the user interface.
- An Express application exposes JSON HTTP endpoints.
- A MySQL database stores users, events, bookings, and reviews.
- The frontend communicates with the backend through Axios.
- The backend accesses MySQL through the `mysql2` driver and SQL query functions in the model layer.

The backend is organized into route, controller, model, middleware, and configuration modules. The inspected implementation is not a MongoDB/Mongoose application.

## 2. Context diagram

```mermaid
flowchart LR
    Visitor[Visitor / User / Admin]
    Browser[React SPA]
    API[Express REST API]
    MySQL[(MySQL Database)]
    Google[Google Identity Services]

    Visitor --> Browser
    Browser -->|HTTPS / JSON| API
    Browser -->|Google credential| Google
    Browser -->|credential verification request| API
    API -->|verify Google ID token| Google
    API -->|SQL via mysql2| MySQL
```

Google token verification is performed by the backend using `google-auth-library` and the configured Google client ID.

## 3. Frontend architecture

### Application composition

`src/App.js` composes the application using:
- `AuthProvider` for shared user state.
- `BrowserRouter` for client-side navigation.
- `Navbar` and `Footer` as shared layout components.
- `AppRoutes` for public, user, and administrator pages.
- `warmUpBackend()` to send a request to `/api/wake-up` after mount.

### Frontend layers

| Layer | Location | Responsibility |
|---|---|---|
| Pages | `src/pages/` | Route-level screens and user workflows |
| Admin pages | `src/pages/admin/` | Event and booking administration |
| Components | `src/components/` | Reusable UI |
| Routes | `src/routes/` | Route table and client-side guards |
| Context | `src/context/` | Shared authentication state |
| API client | `src/api/eventAPI.js` | Axios configuration and API functions |
| Utilities | `src/utils/` | Shared frontend utilities |

### API client

`src/api/eventAPI.js` creates an Axios instance with:

```text
baseURL = REACT_APP_BACKEND_URL + "/api"
```

A request interceptor reads the `token` value from `localStorage` and, when present, adds it as a Bearer token in the `Authorization` header.

### Client-side authentication state

`AuthContext` initializes the user from `localStorage` and keeps the `user` entry synchronized when context state changes. The frontend route guards also read the stored user directly.

The frontend stores authentication data in browser local storage. This is the current implementation, not a statement that local storage is the preferred security design.

## 4. Backend architecture

### Request path

```mermaid
flowchart TD
    Client[React frontend]
    Express[Express app: server/api/index.js]
    Cors[CORS middleware]
    Json[JSON body parser]
    Routes[Route modules]
    Auth[JWT protect middleware]
    Role[isAdmin middleware]
    Controller[Controller functions]
    Model[SQL model functions]
    DB[(MySQL)]

    Client --> Express
    Express --> Cors --> Json --> Routes
    Routes --> Auth
    Auth --> Role
    Role --> Controller
    Routes --> Controller
    Controller --> Model --> DB
```

The diagram represents the intended layering. Actual middleware application varies by endpoint; consult `API_DOCUMENTATION.md` for the route-level behavior observed in source.

### Backend modules

| Layer | Location | Responsibility |
|---|---|---|
| Entry point | `server/api/index.js` | Loads environment, configures Express, mounts routes, starts listener |
| Configuration | `server/config/` | MySQL connection and CORS allowed origin |
| Routes | `server/routes/` | Maps HTTP methods and paths to middleware/controllers |
| Controllers | `server/controllers/` | Reads request input and returns HTTP responses |
| Models | `server/models/` | Executes parameterized SQL queries |
| Middleware | `server/middlewares/` | JWT authentication, administrator role check, error response |
| Utilities | `server/utils/` | JWT generation |

### Backend startup

The backend entry point:
1. Loads environment variables with `dotenv`.
2. Loads the MySQL connection module.
3. Loads the configured frontend origin.
4. Creates an Express application.
5. Configures CORS and JSON parsing.
6. Mounts admin, user, event, booking, and review routes under `/api`.
7. Starts listening on `PORT`, defaulting to `4000`.

The current entry point registers the error handler before the JSON parser and route modules. Express error middleware is conventionally registered after routes so that errors forwarded by downstream handlers can reach it; verify and correct this ordering as a separate code change.

## 5. Authentication and authorization

### Email/password flow
1. The frontend sends credentials to `POST /api/users/login`.
2. The controller loads the user by email.
3. `bcryptjs` compares the submitted password with the stored hash.
4. The backend generates a JWT containing the user ID and role.
5. The response contains the token and a limited user object.
6. The frontend stores the returned token and user in local storage.

### Google flow
1. The frontend obtains a Google credential.
2. It sends the credential to `POST /api/users/google` in a request property named `token`.
3. The backend verifies the ID token against `GOOGLE_CLIENT_ID`.
4. The backend finds or creates a user and returns a Fiesta JWT.

### Protected requests
The `protect` middleware extracts a Bearer token from the `Authorization` header and verifies it using `JWT_SECRET`. On success, the decoded JWT payload is assigned to `req.user`.

The `isAdmin` middleware checks `req.user.role === "admin"`.

The frontend also has `GuestRoute`, `UserRoutes`, and `AdminRoute` components. These checks improve navigation behavior but do not replace server-side authorization.

## 6. Data architecture

The SQL schema defines four tables:

- `users`: accounts and role values.
- `events`: event metadata and creator reference.
- `bookings`: user-to-event booking records and requested attendee quantity.
- `reviews`: user-to-event ratings and comments.

The booking count is derived from `SUM(bookings.number_of_people)` for an event. There is no separate persisted `available_seats` field in the inspected schema.

## 7. External services and deployment

The README identifies:
- Netlify as the frontend host.
- Render as the backend host.
- Google as the identity provider for Google sign-in.

The code also contains a backend warm-up endpoint and a frontend warm-up call, consistent with an attempt to reduce delays from a sleeping backend service.

The exact deployed service configuration, database provider, custom domains, build settings, and runtime versions are not established by repository source alone.

## 8. Architectural constraints and risks

- A single `mysql2.createConnection()` is used rather than a connection pool.
- Booking insertion and capacity calculation are separate operations; the insert does not visibly use a transaction or atomic capacity guard.
- Some event and booking routes accept identifiers from request parameters without requiring JWT authentication.
- The current JWT generator has a fallback secret value. Production must provide a strong `JWT_SECRET`; a fallback should not be relied on.
- Browser local storage is used for JWT persistence.
- CORS allows the origin configured by `FRONTEND_URL`; ensure it exactly matches the deployed frontend origin.
