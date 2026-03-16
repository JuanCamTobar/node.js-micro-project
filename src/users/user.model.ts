import { Schema, model, Document } from "mongoose";
import { UserInput } from "./user.interface";

export interface UserDocument extends UserInput, Document {}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },
  },
  { timestamps: true },
);

export const User = model<UserDocument>("User", userSchema);
