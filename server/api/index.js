require("dotenv").config();
const express = require("express");
const cors = require("cors");
require("../config/dbConnection");
const allowedOrigins = require("../config/origins");

const userRoutes = require("../routes/userRoutes");
const eventRoutes = require("../routes/eventRoutes");
const bookingRoutes = require("../routes/bookingRoutes");
const adminRoutes = require("../routes/adminRoutes");
const reviewRoutes = require("../routes/reviewRoutes");
const errorHandler = require("../middlewares/errorHandler");

const app = express();

app.use(
  cors({
    origin: allowedOrigins,
  }),
);

app.use(express.json());

// Waking-up the backend
app.get("/api/wake-up", (req, res) => {
  res.status(200).send("Backend awake and running!");
});

app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
