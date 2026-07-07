import { METALS_API_URL } from "@/lib/environment";

/**
 * Fetches live metal rates (gold and silver) from the configured API.
 * If the environment variable `METALS_API_URL` is not set or the fetch fails,
 * returns fallback static rates.
 */
export async function fetchMetalRates(): Promise<{ gold: number; silver: number }> {
  const fallback = { gold: 5000, silver: 70 };
  if (!METALS_API_URL) return fallback;
  try {
    const res = await fetch(METALS_API_URL);
    if (!res.ok) throw new Error("Network response was not ok");
    const data = await res.json();
    // Expecting response shape: { gold: number, silver: number }
    if (typeof data.gold === "number" && typeof data.silver === "number") {
      return { gold: data.gold, silver: data.silver };
    }
    return fallback;
  } catch (e) {
    console.error("Failed to fetch metal rates:", e);
    return fallback;
  }
}
