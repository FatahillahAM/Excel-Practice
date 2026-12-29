import { cache } from "react";

/**
 * Server only: the server's clock, read once per request, so every section of
 * a page agrees on "today" (the refresh at local midnight renders right after
 * the day changed). Call it after a request-time read, as `new Date()`.
 */
export const requestNow = cache(() => new Date());
