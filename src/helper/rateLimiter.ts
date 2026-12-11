import { Request } from "express";
import rateLimit from "express-rate-limit";

// Render serves the app behind Cloudflare, which passes the visitor's real IP
// in `cf-connecting-ip`. Without this, every visitor can share one counter.
const clientKey = (req: Request) => {
  const cfIp = req.headers["cf-connecting-ip"];
  return (Array.isArray(cfIp) ? cfIp[0] : cfIp) || req.ip || "unknown";
};

const tooMany = {
  success: false,
  message: "Too many requests from this IP, please try again later.",
  data: null,
};

const makeLimiter = (max: number) =>
  rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    limit: max,
    keyGenerator: clientKey,
    message: tooMany,
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });

// Each limiter keeps its own counter, so heavy use of one route
// no longer blocks the others.

// Public certificate verification by serial number.
export const verifyLimiter = makeLimiter(20);

// Public certificate PDF download.
export const pdfLimiter = makeLimiter(10);

// Logged-in admin panel routes.
export const adminLimiter = makeLimiter(300);
