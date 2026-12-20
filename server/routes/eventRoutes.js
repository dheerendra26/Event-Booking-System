const express = require("express");
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  getAttendeesCount,
  deleteEvent,
} = require("../controllers/eventController");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getEvents);
router.get("/:id", getEvent);

router.post("/", protect, isAdmin, createEvent);
router.put("/:id", protect, isAdmin, updateEvent);
router.get("/:id/attendees-count", protect, isAdmin, getAttendeesCount);
router.delete("/delete-event/:id", protect, isAdmin, deleteEvent);

module.exports = router;
