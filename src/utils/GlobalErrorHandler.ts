import { Request, Response, NextFunction } from "express";

const errorHandlerMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("❌ Error:", err);

    res.status(err.statusCode || 500).json({
        success: false,
        errorDetails: {
            message: err?.message || "Internal Server Error",
        },
        message: err?.message || "Internal Server Error",
    });
};

export default errorHandlerMiddleware;
