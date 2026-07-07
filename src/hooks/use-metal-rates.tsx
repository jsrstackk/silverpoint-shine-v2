import { useState, useEffect, createContext, useContext } from "react";
import { supabase } from "@/lib/supabase";

type MetalRates = {
  gold: number; // rate per gram
  silver: number; // rate per gram
};

type MetalRatesContextType = {
  rates: MetalRates;
  loading: boolean;
  calculatePrice: (weightGrams: number, purity: string, makingCharges: number) => number;
};

const defaultRates: MetalRates = {
  gold: 7400,
  silver: 95.5,
};

const MetalRatesContext = createContext<MetalRatesContextType>({
  rates: defaultRates,
  loading: false,
  calculatePrice: (w, _p, m) => Math.round(w * defaultRates.gold + m),
});

export function MetalRatesProvider({ children }: { children: React.ReactNode }) {
  const [rates, setRates] = useState<MetalRates>(defaultRates);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchRates() {
      try {
        const { data, error } = await supabase.from("live_metal_rates").select("*");
        if (error) throw error;
        if (data && data.length > 0) {
          const gold = data.find((r) => r.metal === "gold")?.rate_per_gram || defaultRates.gold;
          const silver = data.find((r) => r.metal === "silver")?.rate_per_gram || defaultRates.silver;
          setRates({ gold, silver });
        }
      } catch {
        // silently fall back to defaults
      }
    }
    fetchRates();
  }, []);

  const calculatePrice = (weightGrams: number, purity: string, makingCharges: number) => {
    const isSilver = purity.toLowerCase().includes("silver") || purity.toLowerCase().includes("sterling");
    const baseRate = isSilver ? rates.silver : rates.gold;
    const metalValue = weightGrams * baseRate;
    return Math.round(metalValue + makingCharges);
  };

  return (
    <MetalRatesContext.Provider value={{ rates, loading, calculatePrice }}>
      {children}
    </MetalRatesContext.Provider>
  );
}

export function useMetalRates() {
  return useContext(MetalRatesContext);
}
