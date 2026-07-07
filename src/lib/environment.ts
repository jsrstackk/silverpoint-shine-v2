/**
 * Central place for app environment variables.
 * Using safe fallbacks so the app can still build/run when env vars are missing.
 */

export const METALS_API_URL: string =
  import.meta.env.VITE_METALS_API_URL || "";
