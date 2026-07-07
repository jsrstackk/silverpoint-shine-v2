import { useState, useEffect, useCallback } from "react";

export function useRazorpay() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (document.querySelector(`script[src="https://checkout.razorpay.com/v1/checkout.js"]`)) {
      setIsLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => console.error("Failed to load Razorpay script");
    document.body.appendChild(script);

    return () => {
      // Typically we don't remove it once loaded to avoid re-fetching, 
      // but it's safe to let it persist in the body.
    };
  }, []);

  const openPayment = useCallback(
    (options: any) => {
      if (!isLoaded) {
        console.error("Razorpay SDK not loaded yet");
        return;
      }
      
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
            console.error("Payment Failed", response.error);
            if (options.onPaymentFailed) {
              options.onPaymentFailed(response.error);
            }
        });
        rzp.open();
      }
    },
    [isLoaded]
  );

  return { isLoaded, openPayment };
}
