# Database Schema

## 1. Overview

Fiesta uses MySQL. The repository's schema definition is `event_booking_schema.sql`.

The schema creates four tables:

1. `users`
2. `events`
3. `bookings`
4. `reviews`

The SQL below describes the structure present in the repository. It does not represent a migration history or prove that a production database has exactly this schema.

## 2. Entity relationship diagram

```mermaid
erDiagram
    USERS ||--o{ EVENTS : creates
    USERS ||--o{ BOOKINGS : makes
    EVENTS ||--o{ BOOKINGS : receives
    USERS ||--o{ REVIEWS : writes
    EVENTS ||--o{ REVIEWS : receives

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password
        enum role
        timestamp created_at
    }

    EVENTS {
        int id PK
        varchar title
        text description
        date date
        varchar location
        int capacity
        text banner_image_url
        text thumbnail_url
        time start_time
        time end_time
        varchar category
        varchar organizer_name
        varchar organizer_email
        text venue_details
        boolean is_online
        text meeting_link
        decimal price
        text tags
        varchar status
        timestamp created_at
        int created_by FK
    }

    BOOKINGS {
        int id PK
        int user_id FK
        int event_id FK
        int number_of_people
        timestamp created_at
    }

    REVIEWS {
        int id PK
        int user_id FK
        int event_id FK
        int rating
        text comment
        timestamp created_at
    }
```

## 3. Table definitions

### `users`

| Column       | Type                   | Constraints / default       | Description                               |
| ------------ | ---------------------- | --------------------------- | ----------------------------------------- |
| `id`         | `INT`                  | Primary key, auto increment | User identifier                           |
| `name`       | `VARCHAR(255)`         | `NOT NULL`                  | Display name                              |
| `email`      | `VARCHAR(255)`         | `UNIQUE`, `NOT NULL`        | Login email                               |
| `password`   | `VARCHAR(255)`         | `NOT NULL`                  | Password hash for password-based accounts |
| `role`       | `ENUM('user','admin')` | `NOT NULL`, default `user`  | Application role                          |
| `created_at` | `TIMESTAMP`            | Default current timestamp   | Account creation time                     |

**Implementation note:** `createGoogleUser()` inserts `NULL` into `password`, while this schema declares `password NOT NULL`. Google account creation can therefore fail against a database created exactly from this schema unless the deployed schema differs or the schema is changed. Resolve this mismatch deliberately before relying on Google registration.

### `events`

| Column             | Type            | Constraints / default                  | Description                |
| ------------------ | --------------- | -------------------------------------- | -------------------------- |
| `id`               | `INT`           | Primary key, auto increment            | Event identifier           |
| `title`            | `VARCHAR(255)`  | Nullable in schema                     | Event title                |
| `description`      | `TEXT`          | Nullable                               | Event description          |
| `date`             | `DATE`          | Nullable                               | Event date                 |
| `location`         | `VARCHAR(255)`  | Nullable                               | Event location             |
| `capacity`         | `INT`           | Nullable                               | Maximum event capacity     |
| `banner_image_url` | `TEXT`          | Nullable                               | Banner image URL           |
| `thumbnail_url`    | `TEXT`          | Nullable                               | Thumbnail URL              |
| `start_time`       | `TIME`          | Nullable                               | Start time                 |
| `end_time`         | `TIME`          | Nullable                               | End time                   |
| `category`         | `VARCHAR(100)`  | Nullable                               | Event category             |
| `organizer_name`   | `VARCHAR(255)`  | Nullable                               | Organizer name             |
| `organizer_email`  | `VARCHAR(255)`  | Nullable                               | Organizer email            |
| `venue_details`    | `TEXT`          | Nullable                               | Venue information          |
| `is_online`        | `BOOLEAN`       | Nullable                               | Online-event flag          |
| `meeting_link`     | `TEXT`          | Nullable                               | Online meeting URL         |
| `price`            | `DECIMAL(10,2)` | Nullable                               | Event price                |
| `tags`             | `TEXT`          | Nullable                               | Event tags                 |
| `status`           | `VARCHAR(50)`   | Nullable                               | Event status               |
| `created_at`       | `TIMESTAMP`     | Default current timestamp              | Record creation time       |
| `created_by`       | `INT`           | FK to `users.id`, `ON DELETE SET NULL` | User who created the event |

### `bookings`

| Column             | Type        | Constraints / default                              | Description                                    |
| ------------------ | ----------- | -------------------------------------------------- | ---------------------------------------------- |
| `id`               | `INT`       | Primary key, auto increment                        | Booking identifier                             |
| `user_id`          | `INT`       | `NOT NULL`, FK to `users.id`, `ON DELETE CASCADE`  | User who made the booking                      |
| `event_id`         | `INT`       | `NOT NULL`, FK to `events.id`, `ON DELETE CASCADE` | Booked event                                   |
| `number_of_people` | `INT`       | Default `1`                                        | Number of attendees represented by the booking |
| `created_at`       | `TIMESTAMP` | Default current timestamp                          | Booking creation time                          |

No unique constraint on `(user_id, event_id)` is defined in the schema. Multiple booking rows for the same user and event are therefore not prevented by this table definition.

### `reviews`

| Column       | Type        | Constraints / default                              | Description          |
| ------------ | ----------- | -------------------------------------------------- | -------------------- |
| `id`         | `INT`       | Primary key, auto increment                        | Review identifier    |
| `user_id`    | `INT`       | `NOT NULL`, FK to `users.id`, `ON DELETE CASCADE`  | Review author        |
| `event_id`   | `INT`       | `NOT NULL`, FK to `events.id`, `ON DELETE CASCADE` | Reviewed event       |
| `rating`     | `INT`       | `CHECK (rating BETWEEN 1 AND 5)`                   | Rating               |
| `comment`    | `TEXT`      | Nullable                                           | Review text          |
| `created_at` | `TIMESTAMP` | Default current timestamp                          | Review creation time |

The schema does not define a unique constraint on `(user_id, event_id)`, so it does not itself restrict a user to one review per event.

## 4. Relationships and deletion behavior

| Parent   | Child      | Foreign key         | On parent deletion         |
| -------- | ---------- | ------------------- | -------------------------- |
| `users`  | `events`   | `events.created_by` | Set `created_by` to `NULL` |
| `users`  | `bookings` | `bookings.user_id`  | Cascade delete bookings    |
| `events` | `bookings` | `bookings.event_id` | Cascade delete bookings    |
| `users`  | `reviews`  | `reviews.user_id`   | Cascade delete reviews     |
| `events` | `reviews`  | `reviews.event_id`  | Cascade delete reviews     |

The event deletion controller also explicitly deletes bookings before deleting the event. The schema's foreign key would cascade booking deletion as well. Review rows are configured to cascade when the event is deleted.

## 5. Booking and capacity calculation

The available-seat endpoint calculates:

```sql
SELECT
  e.capacity,
  COALESCE(SUM(b.number_of_people), 0) AS total_booked
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id
WHERE e.id = ?
GROUP BY e.capacity;
```

Then:

```text
seatsLeft = capacity - totalBooked
```

The response clamps `seatsLeft` to zero or above and returns `isPossibleToBook` based on whether the computed value is positive.

This is a read-time calculation. The booking insertion code does not visibly perform the capacity check in the same transaction, so concurrent requests can potentially exceed capacity.

## 6. Seed data

The SQL file inserts a sample administrator record with a bcrypt password hash. Treat this as development/demo seed data. Do not publish or reuse demo credentials in production. If the seed has already been applied to a public database, rotate or disable the seeded account.

## 7. Applying the schema

From the repository root, after creating the target database:

```bash
mysql -u YOUR_DB_USER -p YOUR_DB_NAME < event_booking_schema.sql
```

The schema file does not create the database itself. Ensure the target database exists and the configured MySQL account has permission to create tables and insert the seed record.
