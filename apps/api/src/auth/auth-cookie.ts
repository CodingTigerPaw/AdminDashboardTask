import { CookieOptions } from "express";

export const authCookieName = "access_token";

export function getAuthCookieOptions(): CookieOptions {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    maxAge: 60 * 60 * 1000,
    path: "/",
    // Lax keeps the local Docker setup simple while still avoiding most
    // cross-site cookie sends that are not needed by this SPA.
    sameSite: "lax",
    secure: isProduction,
  };
}
