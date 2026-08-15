import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGODB_URI}Raxor-Cart`);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log("mongoDB connection failed:", error);
  }
};
export default connectDB;
