const db = require("../config/dbConnection");

const createBooking = (
  { user_id, event_id, number_of_people = 1 },
  callback,
) => {
  db.getConnection((connectionError, connection) => {
    if (connectionError) {
      return callback(connectionError, null);
    }

    connection.beginTransaction((transactionError) => {
      if (transactionError) {
        connection.release();
        return callback(transactionError, null);
      }

      const rollback = (err) => {
        connection.rollback(() => {
          connection.release();
          callback(err, null);
        });
      };

      connection.query(
        "SELECT capacity FROM events WHERE id = ? FOR UPDATE",
        [event_id],
        (eventError, events) => {
          if (eventError) return rollback(eventError);

          if (events.length === 0) {
            return rollback(new Error("EVENT_NOT_FOUND"));
          }

          const capacity = Number(events[0].capacity);

          connection.query(
            `SELECT COALESCE(SUM(number_of_people), 0) AS total_booked
             FROM bookings WHERE event_id = ?`,
            [event_id],
            (bookingError, results) => {
              if (bookingError) return rollback(bookingError);

              const totalBooked = Number(results[0].total_booked);

              if (totalBooked + number_of_people > capacity) {
                return rollback(new Error("INSUFFICIENT_CAPACITY"));
              }

              connection.query(
                `INSERT INTO bookings
                 (user_id, event_id, number_of_people)
                 VALUES (?, ?, ?)`,
                [user_id, event_id, number_of_people],
                (insertError, result) => {
                  if (insertError) return rollback(insertError);

                  connection.commit((commitError) => {
                    if (commitError) return rollback(commitError);

                    connection.release();
                    callback(null, result);
                  });
                },
              );
            },
          );
        },
      );
    });
  });
};

const getBookingsByUser = (user_id, callback) => {
  const query = `
        SELECT b.id AS booking_id, e.title, e.date, e.location
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.user_id = ?
        ORDER BY e.date DESC
    `;
  db.query(query, [user_id], callback);
};

const getAllBookings = (creatorId, limit, offset, filters, callback) => {
  const conditions = ["e.created_by = ?"];
  const params = [creatorId];

  if (filters.search) {
    const keywords = filters.search.split(/\s+/).filter(Boolean);

    keywords.forEach((keyword) => {
      conditions.push("e.title LIKE ?");
      params.push(`%${keyword}%`);
    });
  }

  if (filters.location) {
    conditions.push("e.location LIKE ?");
    params.push(`%${filters.location}%`);
  }

  if (filters.date) {
    conditions.push("DATE(e.date) = ?");
    params.push(filters.date);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const baseQuery = `
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN events e ON b.event_id = e.id
    ${whereClause}
  `;

  const query = `
    SELECT
      b.id AS booking_id,
      u.name AS user_name,
      e.title AS event_title,
      e.location AS event_location,
      e.date
    ${baseQuery}
    ORDER BY e.date DESC
    LIMIT ? OFFSET ?
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    ${baseQuery}
  `;

  db.query(countQuery, params, (countError, countResult) => {
    if (countError) return callback(countError);

    db.query(query, [...params, limit, offset], (error, bookings) => {
      if (error) return callback(error);

      callback(null, {
        bookings,
        total: Number(countResult[0].total),
      });
    });
  });
};

module.exports = {
  createBooking,
  getBookingsByUser,
  getAllBookings,
};
