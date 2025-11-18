class UnauthorizedError extends Error {
  statusCode: number;

  constructor(message: string = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
    this.statusCode = 401; // HTTP 401 Unauthorized

    // Ensures that the stack trace includes this class name
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, UnauthorizedError);
    }
  }
}

export default UnauthorizedError;
