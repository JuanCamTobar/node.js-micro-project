import { Schema, model, Document, Types } from "mongoose";
import { GroupRole } from "./group.interface";

export interface MembershipDocument {
  userId: Types.ObjectId;
  role: GroupRole;
}

export interface GroupDocument extends Document {
  name: string;
  description?: string;
  createdBy: Types.ObjectId;
  members: MembershipDocument[];
}

const membershipSchema = new Schema<MembershipDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["group_admin", "member"], default: "member" },
  },
  { _id: false },
);

const groupSchema = new Schema<GroupDocument>(
  {
    name: { type: String, required: true },
    description: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: { type: [membershipSchema], default: [] },
  },
  { timestamps: true },
);

export const Group = model<GroupDocument>("Group", groupSchema);
