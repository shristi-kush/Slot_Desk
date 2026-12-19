import { ZodError } from "zod";
import mongoose from "mongoose";

export class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function notFound(message = "Resource not found") {
  return new AppError(404, message);
}

export function conflict(message) {
  return new AppError(409, message);
}

export function badRequest(message) {
  return new AppError(400, message);
}

export function unauthorized(message = "Sign in to continue") {
  return new AppError(401, message);
}

export function forbidden(message) {
  return new AppError(403, message);
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const message = err.errors.map((e) => e.message).join("; ");
    return res.status(400).json({ error: message });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes("slot")) {
      return res.status(409).json({ error: "That slot is already taken" });
    }
    if (fields.includes("studentEmail") || fields.includes("drive")) {
      return res
        .status(409)
        .json({ error: "You already have a slot for this drive" });
    }
    if (fields.includes("email")) {
      return res
        .status(409)
        .json({ error: "An account with that email already exists" });
    }
    return res.status(409).json({ error: "Duplicate record" });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: "Invalid id" });
  }

  return res.status(500).json({ error: "Internal server error" });
}
