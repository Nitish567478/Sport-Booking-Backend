const mongoose = require("mongoose");

async function connectDB(uri) {
  try {
    if (!uri) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    console.log("Connecting to Mongo...");
    await mongoose.connect(uri); 
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("Mongo connection error:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
