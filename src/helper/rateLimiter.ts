import crypto from "crypto";
import { Request } from "express";
import rateLimit from "express-rate-limit";

const headerValue = (req: Request, name: string) => {
  const value = req.headers[name];
  return (Array.isArray(value) ? value[0] : value) || "";
};

// The websites forward requests from their own servers and pass the visitor's
// IP in `x-wgg-client-ip`. Trust it only with the shared WGG_PROXY_SECRET.
const trustedProxyClientIp = (req: Request) => {
  const secret = process.env.WGG_PROXY_SECRET || "";
  const given = headerValue(req, "x-wgg-proxy-secret");
  if (!secret || !given) return "";
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return "";
  return headerValue(req, "x-wgg-client-ip");
};

// Render serves the app behind Cloudflare, which passes the visitor's real IP
// in `cf-connecting-ip`. Without this, every visitor can share one counter.
const clientKey = (req: Request) => {
  const proxiedIp = trustedProxyClientIp(req);
  if (proxiedIp) return proxiedIp;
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
