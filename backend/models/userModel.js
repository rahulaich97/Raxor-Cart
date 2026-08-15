import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, require: true },
    lastName: { type: String, require: true },
    profilePicture: { type: String, default: "" }, //cloudinary image url
    profilePicPublicId: { type: String, default: "" }, //Cloudinary public id for deletion
    email: { type: String, require: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    token: { type: String, default: null },
    isVerified: { type: Boolean, default: false },
    isLoggedIn: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    address: { type: String },
    city: { type: String },
    zipCode: { type: String },
    phoneNo: { type: String },
  },
  { timestamps: true },
);

export const User = mongoose.model("user", userSchema);
