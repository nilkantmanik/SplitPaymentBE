import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import UnauthorizedError from "../utils/unAuthorized";

const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const headerToken = req.header("Authorization")?.split(" ")[1]; // Expect "Bearer <token>"

    const cookieToken = req.cookies?.accessToken;
    // console.log("cookieToken", cookieToken);
    // console.log("headerToken", headerToken);

    const token = headerToken || cookieToken;

    if (!token) {
      res.status(401).json({ message: "Access Denied: No Token Provided" });
      return;
    }

    const decoded: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);

    // console.log(decoded);

    const userid = decoded._id as string;
    (req as any).user = userid;
    (req as any).userObj = decoded;

    next();
  } catch (error) {
    // next(new UnauthorizedError("jwt expired"));
    if (error instanceof jwt.TokenExpiredError) {
      return next(new UnauthorizedError("Token has expired"));
    } else if (error instanceof jwt.JsonWebTokenError) {
      return next(new UnauthorizedError("Invalid token"));
    }
    return next(new UnauthorizedError("Authentication failed"));
  }
};

export default authenticateUser;
