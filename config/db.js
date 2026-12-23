const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    const Reel = require("../models/Reel");
    const FeedLike = require("../models/FeedLike");
    const FeedComment = require("../models/FeedComment");
    const Quote = require("../models/Quote");
    Reel.syncIndexes().catch((error) => {
      console.error("Could not sync reel indexes", error.message);
    });
    FeedLike.syncIndexes().catch((error) => {
      console.error("Could not sync feed like indexes", error.message);
    });
    FeedComment.syncIndexes().catch((error) => {
      console.error("Could not sync feed comment indexes", error.message);
    });
    Quote.syncIndexes().catch((error) => {
      console.error("Could not sync quote indexes", error.message);
    });
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
