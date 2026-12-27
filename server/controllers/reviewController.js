const db = require("../config/dbConnection");

const publishReview = (req, res) => {
  const { event_id, rating, comment } = req.body;
  const user_id = req.user.id;

  if (!event_id) {
    return res.status(400).json({
      message: "Event ID is required",
    });
  }

  const normalizedRating =
    typeof rating === "string" && rating.trim() !== ""
      ? Number(rating)
      : rating;

  if (
    !Number.isInteger(normalizedRating) ||
    normalizedRating < 1 ||
    normalizedRating > 5
  ) {
    return res.status(400).json({
      message: "Rating must be an integer between 1 and 5",
    });
  }

  const eligibilityQuery = `
    SELECT e.id
    FROM events e
    INNER JOIN bookings b ON b.event_id = e.id
    WHERE e.id = ?
      AND b.user_id = ?
      AND e.date < CURDATE()
    LIMIT 1
  `;

  db.query(
    eligibilityQuery,
    [event_id, user_id],
    (eligibilityError, results) => {
      if (eligibilityError) {
        console.error("Review eligibility check failed:", eligibilityError);
        return res.status(500).json({
          message: "Unable to submit review",
        });
      }

      if (results.length === 0) {
        return res.status(403).json({
          message: "You can only review events you have attended",
        });
      }

      const query = `
        INSERT INTO reviews (user_id, event_id, rating, comment)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        query,
        [user_id, event_id, normalizedRating, comment || null],
        (err) => {
          if (err) {
            if (err.code === "ER_DUP_ENTRY") {
              return res.status(409).json({
                message: "You have already reviewed this event",
              });
            }

            console.error("Review submission failed:", err);

            return res.status(500).json({
              message: "Unable to submit review",
            });
          }

          return res.status(201).json({
            message: "Review submitted successfully",
          });
        },
      );
    },
  );
};

const getReviewsByEvent = (req, res) => {
  const { eventId } = req.params;

  const query = `
    SELECT r.rating, r.comment, r.created_at, u.name AS user_name
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.event_id = ?
    ORDER BY r.created_at DESC
  `;

  db.query(query, [eventId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json(results);
  });
};

module.exports = {
  publishReview,
  getReviewsByEvent,
};
