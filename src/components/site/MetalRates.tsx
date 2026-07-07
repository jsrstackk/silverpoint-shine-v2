import { useEffect, useState } from "react";
import { fetchMetalRates } from "@/lib/metals";

/**
 * Displays live gold and silver rates in INR inside a small boxed badge.
 * The rates are fetched from the free API defined by `METALS_API_URL`.
 * If the fetch fails, fallback values (gold: 5000, silver: 70) are shown.
 */
export function MetalRates() {
  const [rates, setRates] = useState<{ gold: number; silver: number }>({ gold: 0, silver: 0 });
  const [loading, setLoading] = useState(true);

  const loadRates = async () => {
    setLoading(true);
    const data = await fetchMetalRates();
    setRates(data);
    setLoading(false);
  };

  useEffect(() => {
    loadRates();
    // Refresh every 5 minutes (300,000 ms)
    const interval = setInterval(loadRates, 300_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hidden md:flex items-center gap-2 rounded-md bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
      {loading ? (
        <span className="animate-pulse">Loading rates…</span>
      ) : (
        <>
          <span>Gold: ₹{rates.gold.toLocaleString()}</span>
          <span className="border-l border-primary/30 pl-2">Silver: ₹{rates.silver.toLocaleString()}</span>
        </>
      )}
    </div>
  );
}
