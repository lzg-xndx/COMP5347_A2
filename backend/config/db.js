// MongoDB connection helper.
import mongoose from "mongoose";

export async function connectDb(mongoUrl) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUrl);
}

