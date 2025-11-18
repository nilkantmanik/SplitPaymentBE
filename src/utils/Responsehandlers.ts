import { Response } from "express";

export const successHandler = (
  res: Response,
  data: any,
  message = "Success",
  statusCode = 200
) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const errorHandler = (res: Response, error: any, statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    errorDetails: {
      message: error || "Internal Server Error",
    },
    message: error || "Internal Server Error",
    // error: error.stack || null,
  });
};
