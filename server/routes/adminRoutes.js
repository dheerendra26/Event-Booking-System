const express = require("express");
const router = express.Router();

const { protect, isAdmin } = require("../middlewares/authMiddleware");
const { createUserByAdmin } = require("../controllers/userController");

router.get("/dashboard", protect, isAdmin, (req, res) => {
  res.json({ message: "Welcome, Admin!" });
});

router.post("/users", protect, isAdmin, createUserByAdmin);

module.exports = router;
