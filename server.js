require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const connectDB = require("./config/db");
const bookingsRouter = require("./routes/bookings");
const publicRouter = require("./routes/public");
const adminRouter = require("./routes/admin");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// API ROUTES
app.use("/api/public", publicRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/admin", adminRouter);

app.get("/", (req, res) => {
  res.send("Badminton Court Booking API");
});

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

(async () => {
  await connectDB(MONGO_URI);

  app.listen(PORT, () => {
    console.log(`Backend is running on port ${PORT}`);
  });
})();
