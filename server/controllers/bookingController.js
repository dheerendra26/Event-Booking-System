const bookingModel = require("../models/Booking");
const db = require("../config/dbConnection");

const bookEvent = (req, res) => {
  const user_id = req.user.id;
  const { event_id, number_of_people = 1 } = req.body;

  if (!event_id) {
    return res.status(400).json({
      message: "Event ID is required",
    });
  }

  if (!Number.isInteger(number_of_people) || number_of_people <= 0) {
    return res.status(400).json({
      message: "Number of people must be a positive integer",
    });
  }

  bookingModel.createBooking({ user_id, event_id, number_of_people }, (err) => {
    if (err) {
      if (err.message === "EVENT_NOT_FOUND") {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      if (err.message === "INSUFFICIENT_CAPACITY") {
        return res.status(409).json({
          message: "Not enough seats available",
        });
      }

      console.error("Booking failed:", err);

      return res.status(500).json({
        message: "Unable to complete booking",
      });
    }

    return res.status(201).json({
      message: "Event booked successfully",
    });
  });
};

const getMyBookings = (req, res) => {
  const user_id = req.user.id;
  bookingModel.getBookingsByUser(user_id, (err, bookings) => {
    if (err) return res.status(500).json({ error: err });
    res.json(bookings);
  });
};

const getAllBookings = (req, res) => {
  const userId = req.user.id;
  const { search, location, date } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "Missing user ID" });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const offset = (page - 1) * limit;

  const filters = {
    search: typeof search === "string" ? search.trim() : "",
    location: typeof location === "string" ? location.trim() : "",
    date: typeof date === "string" ? date : "",
  };

  bookingModel.getAllBookings(userId, limit, offset, filters, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to fetch bookings" });
    }

    res.json({
      bookings: result.bookings,
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    });
  });
};

const checkBooking = (req, res) => {
  const { userId, eventId } = req.params;
  const query = "SELECT * FROM bookings WHERE user_id = ? AND event_id = ?";

  db.query(query, [userId, eventId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      return res.status(200).json({ isBooked: true });
    } else {
      return res.status(200).json({ isBooked: false });
    }
  });
};

const cancelBooking = (req, res) => {
  const userId = req.user.id;
  const { eventId } = req.params;

  const query = "DELETE FROM bookings WHERE user_id = ? AND event_id = ?";

  db.query(query, [userId, eventId], (err, result) => {
    if (err) {
      console.error("Booking cancellation failed:", err);
      return res.status(500).json({
        message: "Unable to cancel booking",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      message: "Booking cancelled successfully",
    });
  });
};

const getAvailableSeats = (req, res) => {
  const { eventId } = req.params;

  const query = `
    SELECT 
      e.capacity,
       COALESCE(SUM(b.number_of_people), 0) AS total_booked
    FROM events e
    LEFT JOIN bookings b ON e.id = b.event_id
    WHERE e.id = ?
    GROUP BY e.capacity
  `;

  db.query(query, [eventId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const { capacity, total_booked } = results[0];
    const seatsLeft = capacity - total_booked;

    res.status(200).json({
      capacity,
      totalBooked: total_booked,
      seatsLeft: seatsLeft > 0 ? seatsLeft : 0,
      isPossibleToBook: seatsLeft > 0,
    });
  });
};

module.exports = {
  bookEvent,
  getMyBookings,
  getAllBookings,
  checkBooking,
  cancelBooking,
  getAvailableSeats,
};
