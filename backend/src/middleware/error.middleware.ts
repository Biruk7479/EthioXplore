import { ErrorRequestHandler, RequestHandler } from "express";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode = typeof err.statusCode === "number" ? err.statusCode : 500;

  res.status(statusCode).json({
    message: err.message ?? "Internal server error"
  });
};
