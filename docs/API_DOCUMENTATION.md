# API Documentation

## 1. Base URL and conventions

The backend mounts all API modules under `/api`.

Local default:

```text
http://localhost:4000/api
```

The frontend Axios client uses:

```text
REACT_APP_BACKEND_URL + "/api"
```

Requests and responses use JSON unless otherwise noted.

### Authentication header

Protected routes expect a JWT in the standard Bearer format:

```http
Authorization: Bearer <JWT>
```

The frontend Axios interceptor adds this header automatically when `localStorage` contains a `token`.

### Response conventions

The exact response shape varies by endpoint. Error responses commonly use a `message` or `error` property. The API does not expose a single documented error schema.

## 2. Endpoint summary

| Method   | Endpoint                                    | Authentication in route      | Purpose                                         |
| -------- | ------------------------------------------- | ---------------------------- | ----------------------------------------------- |
| `GET`    | `/wake-up`                                  | Public                       | Backend warm-up / health-style response         |
| `POST`   | `/users/register`                           | Public                       | Register with email/password                    |
| `POST`   | `/users/login`                              | Public                       | Authenticate with email/password                |
| `POST`   | `/users/google`                             | Public                       | Verify Google ID token and sign in/register     |
| `GET`    | `/admin/dashboard`                          | JWT + admin                  | Admin access check                              |
| `GET`    | `/events`                                   | Public                       | List/filter events                              |
| `GET`    | `/events/:id`                               | Public                       | Get one event                                   |
| `POST`   | `/events`                                   | JWT + admin                  | Create event                                    |
| `PUT`    | `/events/:id`                               | No route middleware observed | Update event                                    |
| `GET`    | `/events/:id/attendees-count`               | JWT + admin                  | Sum attendee quantity                           |
| `DELETE` | `/events/delete-event/:id`                  | No route middleware observed | Delete event and its bookings                   |
| `POST`   | `/bookings`                                 | JWT                          | Create booking                                  |
| `GET`    | `/bookings/me`                              | JWT                          | Current user's bookings                         |
| `GET`    | `/bookings/admin`                           | JWT + admin                  | Bookings for events created by supplied user ID |
| `GET`    | `/bookings/check-booking/:userId/:eventId`  | Public                       | Check whether a user has a booking              |
| `DELETE` | `/bookings/cancel-booking/:userId/:eventId` | No route middleware observed | Delete matching booking rows                    |
| `GET`    | `/bookings/available-seats/:eventId`        | Public                       | Calculate remaining seats                       |
| `POST`   | `/reviews/publish-review`                   | JWT                          | Create review                                   |
| `GET`    | `/reviews/:eventId`                         | JWT                          | List reviews for an event                       |

**Security warning:** Several mutating or user-specific routes are not protected in the route definitions. This table reports the current source behavior; it does not imply those routes are safe for production. See the security observations at the end.

## 3. Authentication endpoints

### Register

`POST /users/register`

Request:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "your-password",
  "role": "user"
}
```

`role` defaults to `"user"` in the controller, but the controller also accepts a caller-supplied role. This is a privilege-escalation risk and must be restricted server-side before production use.

Success (`201`):

```json
{
  "message": "User registered successfully"
}
```

Other observed outcomes:

- `400` when required fields are missing.
- `400` when the email already exists.
- `500` on database errors.

### Login

`POST /users/login`

Request:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

Success (`200`):

```json
{
  "token": "<JWT>",
  "user": {
    "id": 1,
    "name": "Example User",
    "email": "user@example.com",
    "role": "user"
  }
}
```

Invalid credentials return `401`.

### Google login

`POST /users/google`

Request:

```json
{
  "token": "<Google ID token>"
}
```

The backend verifies the token with the configured Google client ID. If an account with the email exists, it returns a Fiesta JWT. Otherwise it attempts to create a user with role `user`.

Success returns a Fiesta JWT and user object. Invalid Google tokens return `401`.

**Implementation caveat:** the Google user insert writes `NULL` to `users.password`, while the repository schema declares that column `NOT NULL`. Check the live schema or fix the mismatch before depending on Google registration.

## 4. Event endpoints

### List events

`GET /events`

Optional query parameters:

| Parameter    | Meaning                                                              |
| ------------ | -------------------------------------------------------------------- |
| `userId`     | User identifier passed to the event model                            |
| `role`       | Role passed to the event model; affects filtering and sort direction |
| `page`       | Page number; minimum 1, default 1                                    |
| `limit`      | Page size; default 9, minimum 1, maximum 50                          |
| `location`   | Partial location match                                               |
| `category`   | Exact category match                                                 |
| `priceRange` | `free`, `low`, or `high`                                             |
| `search`     | Search terms matched against event title                             |
| `date`       | Exact date filter                                                    |

Price filters:

- `free`: `price = 0`
- `low`: `price > 0 AND price <= 500`
- `high`: `price > 500`

The model returns an object containing `events` and `total`. For non-`user` roles, the model adds a `created_by = userId` condition. The route is public, so callers can supply `role` and `userId` themselves; do not treat these query parameters as trusted authorization claims.

### Get event

`GET /events/:id`

Success (`200`): one event row.

Not found (`404`):

```json
{
  "message": "Event not found"
}
```

### Create event

`POST /events`

Authentication: JWT and administrator role.

The controller accepts event fields including:

```json
{
  "title": "Community Meetup",
  "description": "Event description",
  "date": "2027-01-15",
  "location": "Bengaluru",
  "capacity": 100,
  "banner_image_url": "https://example.com/banner.jpg",
  "thumbnail_url": "https://example.com/thumb.jpg",
  "start_time": "10:00:00",
  "end_time": "13:00:00",
  "category": "Technology",
  "organizer_name": "Organizer",
  "organizer_email": "organizer@example.com",
  "venue_details": "Venue details",
  "is_online": false,
  "meeting_link": null,
  "price": 0,
  "tags": "community,technology",
  "status": "upcoming",
  "created_by": 1
}
```

The controller checks for `title`, `date`, `location`, `capacity`, `description`, and `venue_details`. It then inserts the supplied fields.

Success (`201`):

```json
{
  "message": "Event created successfully",
  "eventId": 123
}
```

The route uses `protect` and `isAdmin`, but the controller takes `created_by` from the request body rather than deriving it from `req.user`. Verify ownership assignment before production use.

### Update event

`PUT /events/:id`

The controller accepts a partial event object. Only fields in its allowlist are included in the SQL `UPDATE`: title, description, date, location, capacity, image URLs, start/end time, category, organizer fields, venue details, online flag, meeting link, price, tags, and status.

Success:

```json
{
  "message": "Event updated successfully"
}
```

No authentication middleware is attached in the inspected route definition.

### Attendee count

`GET /events/:id/attendees-count`

Authentication: JWT and administrator role.

Success:

```json
{
  "totalAttendees": 42
}
```

The value is the sum of `number_of_people` for bookings associated with the event.

### Delete event

`DELETE /events/delete-event/:id`

The controller deletes booking rows for the event and then deletes the event.

Success:

```json
{
  "message": "Event and its bookings deleted successfully"
}
```

No authentication middleware is attached in the inspected route definition.

## 5. Booking endpoints

### Create booking

`POST /bookings`

Authentication: JWT.

Request:

```json
{
  "event_id": 123,
  "number_of_people": 2
}
```

The user ID is taken from the verified JWT (`req.user.id`), not the request body.

Success (`201`):

```json
{
  "message": "Event booked successfully"
}
```

The controller checks that `event_id` exists in the request. The model inserts a row into `bookings`. No capacity validation or transaction is visible in this insert path.

### Get current user's bookings

`GET /bookings/me`

Authentication: JWT.

Success: array of booking records with `booking_id`, event `title`, `date`, and `location`.

The user ID is taken from the JWT.

### Get administrator bookings

`GET /bookings/admin`

Authentication: JWT and administrator role.

Query parameters:

- `userId` (required by controller)
- `page` (default 1)
- `limit` (default 10; max 100)
- `search`
- `location`
- `date`

The controller returns:

```json
{
  "bookings": [],
  "total": 0,
  "page": 1,
  "limit": 10,
  "totalPages": 0
}
```

The model filters bookings by `events.created_by = userId`. The route verifies that the caller is an administrator, but the supplied `userId` is still a request parameter.

### Check booking

`GET /bookings/check-booking/:userId/:eventId`

Public route.

Response:

```json
{
  "isBooked": true
}
```

`isBooked` is `false` when no matching row exists.

### Cancel booking

`DELETE /bookings/cancel-booking/:userId/:eventId`

No authentication middleware is attached in the inspected route definition. The controller deletes booking rows matching both supplied IDs and returns:

```json
{
  "message": "Booking cancelled successfully"
}
```

The controller does not check whether the caller owns the booking and does not check whether a row was actually deleted.

### Get available seats

`GET /bookings/available-seats/:eventId`

Public route.

Success:

```json
{
  "capacity": 100,
  "totalBooked": 12,
  "seatsLeft": 88,
  "isPossibleToBook": true
}
```

Returns `404` if the event does not exist.

## 6. Review endpoints

### Publish review

`POST /reviews/publish-review`

Authentication: JWT.

Request:

```json
{
  "event_id": 123,
  "rating": 5,
  "comment": "Well organized event."
}
```

The user ID is taken from `req.user.id`.

Success (`201`):

```json
{
  "message": "Review submitted successfully"
}
```

The database schema has a rating check between 1 and 5. The controller does not visibly validate event attendance or event completion before inserting the review.

### Get reviews

`GET /reviews/:eventId`

Authentication: JWT.

Success: array of review records containing `rating`, `comment`, `created_at`, and `user_name`, ordered newest first.

## 7. Operational endpoint

### Wake-up

`GET /wake-up`

Public endpoint returning:

```text
Backend awake and running!
```

The frontend calls this endpoint during application startup as a backend warm-up request. It is not a comprehensive dependency health check; it does not report database readiness.
