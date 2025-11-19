import { Request, Response } from "express";

import catchAsync from "../utils/catchAsync";
import { errorHandler, successHandler } from "../utils/Responsehandlers";
import UserModel, { IUser } from "../models/user.model";
import { convertExpiryToMs } from "../utils/converttomiliseconds";
import { isValidMongoId } from "../utils/validMongoId";

const generateAccessandRefreshToken = async (
  userId: string
): Promise<{
  accessToken: string;
  refreshToken: string;
} | null> => {
  const user = await UserModel.findById(userId);

  if (!user) {
    return null; // Better than returning empty strings
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshTokenHash = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

export const signup = catchAsync(async (req: Request, res: Response) => {
  const {
    name,
    email,
    password,
    phoneNumber,
    // avatar,
    // upiId,
    // upiQrUrl,
    // preferredCurrency,
  } = req.body;

  if (
    [name, email, password, phoneNumber].some((field) => field?.trim() === "")
  ) {
    return errorHandler(res, "Required feilds are missing");
  }

  const UserExists = await UserModel.findOne({
    $or: [{ phoneNumber }, { email }],
  });

  if (UserExists) {
    return errorHandler(res, "User with this Email or Number already exists");
  }
  const payload = {
    name,
    email,
    password,
    phoneNumber,
  };

  const user = await UserModel.create(payload);

  return successHandler(res, user, "User created Succesfully", 201);
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password, phoneNumber } = req.body;

  const feild = email || phoneNumber;
  if ([feild, password].some((field) => field?.trim() === "")) {
    return errorHandler(res, "Required feilds are missing");
  }

  const UserExists = await UserModel.findOne({
    $or: [{ phoneNumber }, { email }],
  });

  if (!UserExists) {
    return errorHandler(res, "Incorrect Email or Password");
  }

  if (!UserExists._id) {
    return errorHandler(res, "User with this Email or Number does not exists");
  }

  const isPasswordMatched = await UserExists.comparePassword(password);

  if (!isPasswordMatched) {
    return errorHandler(res, "Incorrect Email or Password");
  }

  const tokens = await generateAccessandRefreshToken(UserExists._id.toString());

  if (!tokens) {
    return errorHandler(res, "User with this Email or Number does not exists");
  }

  const { accessToken, refreshToken } = tokens;

  const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || "5d";
  const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || "25d";

  const accessTokenExpiryinMS = convertExpiryToMs(ACCESS_TOKEN_EXPIRY!);
  const refreshTokenExpiryinMS = convertExpiryToMs(REFRESH_TOKEN_EXPIRY!);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Only for HTTPS in production
    sameSite: "strict",
    maxAge: accessTokenExpiryinMS,
  });

  // res.cookie("refreshToken", refreshToken, {
  //   httpOnly: true,
  //   secure: process.env.NODE_ENV === "production",
  //   sameSite: "strict",
  //   maxAge: refreshTokenExpiryinMS,
  // });

  const {
    _id,
    name,
    email: UserEmail,
    phoneNumber: UserPhone,
    avatar,
    ...rest
  } = UserExists;

  const formattedUser = {
    _id,
    name,
    UserEmail,
    UserPhone,
    avatar,
  };

  return successHandler(
    res,
    {
      accessToken,
      refreshToken,
      user: formattedUser,
    },
    "User Logged in Successfully",
    200
  );
});

export const getProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user;

  if (!isValidMongoId(userId)) {
    return errorHandler(res, "Invalid User ID", 400);
  }

  const User = await UserModel.findById(userId);

  if (!User) {
    return errorHandler(res, "User does Not exists");
  }

  return successHandler(
    res,
    User,
    "Current user Details fetched Succesfully",
    200
  );
});
export const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const Users = await UserModel.find();

  if (!Users) {
    return errorHandler(res, "User does Not exists");
  }

  return successHandler(res, Users, "Users Details fetched Succesfully", 200);
});
