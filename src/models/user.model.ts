import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcrypt";
import jwt, { Secret, SignOptions } from "jsonwebtoken";

import { AuthProvider, CurrencyEnum } from "../utils/UserConstants";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  isVerified: boolean;
  authProvider: AuthProvider;
  phoneNumber: string;
  upiId?: string;
  upiQrUrl?: string;
  refreshTokenHash?: string;
  preferredCurrency?: CurrencyEnum;

  comparePassword(password: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

const UserSchema = new Schema<IUser>(
  {
    // all basic required feilds
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phoneNumber: { type: String, required: true },

    // user image
    avatar: { type: String, default: null },

    // to check if user is verfied or not
    isVerified: { type: Boolean, default: false },

    // for OAuth purposes
    authProvider: {
      type: String,
      enum: Object.values(AuthProvider),
      default: AuthProvider.NONE,
    },

    // to recive money
    upiId: { type: String, required: false },
    upiQrUrl: { type: String, required: false },

    // for session maintenance
    refreshTokenHash: { type: String, required: false, default: null },

    // future use default inr
    preferredCurrency: {
      type: String,
      required: false,
      enum: Object.values(CurrencyEnum),
      default: CurrencyEnum.INR,
    },
  },
  { timestamps: true }
);

UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

UserSchema.methods.generateAccessToken = function (this: IUser): string {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  const expiresIn = process.env.ACCESS_TOKEN_EXPIRY || "1d";
  // console.log("ACCESS_TOKEN_SECRET", ACCESS_TOKEN_SECRET);
  // console.log("expiresIn", expiresIn);

  // Fail fast with a clear message — avoids passing `undefined` into jwt.sign
  if (!ACCESS_TOKEN_SECRET) {
    throw new Error(
      "ACCESS_TOKEN_SECRET is not defined in environment variables"
    );
  }

  const payload = {
    _id: this._id?.toString?.() ?? this._id,
    email: this.email,
    name: this.name,
  };

  const accessToken = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
    expiresIn: expiresIn as SignOptions["expiresIn"], // Ensure correct type
  });

  return accessToken;
};
UserSchema.methods.generateRefreshToken = function (this: IUser): string {
  const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
  const expiresIn = process.env.REFRESH_TOKEN_EXPIRY || "1d";
  // console.log("REFRESH_TOKEN_SECRET", REFRESH_TOKEN_SECRET);
  // console.log("expiresIn", expiresIn);

  // Fail fast with a clear message — avoids passing `undefined` into jwt.sign
  if (!REFRESH_TOKEN_SECRET) {
    throw new Error(
      "REFRESH_TOKEN_SECRET is not defined in environment variables"
    );
  }

  const payload = {
    _id: this._id?.toString?.() ?? this._id,
    email: this.email,
    name: this.name,
  };

  const accessToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    expiresIn: expiresIn as SignOptions["expiresIn"], // Ensure correct type
  });

  return accessToken;
};

// Export Model

const User = mongoose.model<IUser>("User", UserSchema);
export default User;
