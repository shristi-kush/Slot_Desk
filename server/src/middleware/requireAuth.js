import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError, unauthorized } from "./errorHandler.js";
import { User } from "../models/User.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) {
      throw unauthorized("Sign in to continue");
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).select("name email").lean();
    if (!user) {
      throw unauthorized("Sign in to continue");
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(unauthorized("Sign in to continue"));
  }
}
