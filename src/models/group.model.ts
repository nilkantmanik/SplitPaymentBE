import mongoose, { Schema, Document, ObjectId } from "mongoose";

export interface IGroupMember {
  user: ObjectId;
  isAdmin: boolean;
  joinedAt: Date;
  status: "active" | "removed";
}

export interface IGroup extends Document {
  name: string;
  description?: string;
  groupAvatar?: string;
  members: IGroupMember[];
  createdBy: ObjectId;
  isActive: boolean;
}

const GroupSchema = new Schema<IGroup>(
  {
    // basic
    name: { type: String, required: true },

    // optional UI fields
    description: { type: String, default: "" },
    groupAvatar: { type: String, default: "" },

    // group members
    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        isAdmin: { type: Boolean, default: false },
        joinedAt: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ["active", "removed"],
          default: "active",
        },
      },
    ],

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Group = mongoose.model<IGroup>("Group", GroupSchema);
export default Group;
