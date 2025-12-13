require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const publicRoutes = require("./routes/public");
const bookingRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/public", publicRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("Sports Facility Booking API running");
});

connectDB(process.env.MONGO_URI);

const PORT = process.env.PORT || 4000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
});
