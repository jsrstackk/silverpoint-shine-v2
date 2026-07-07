import { createServerFn } from "@tanstack/react-start";
import { supabase } from "./supabase";

const RAZORPAY_API = "https://api.razorpay.com/v1";

// We use process.env to get the secret, which is only available on the server.
const getRazorpayAuthHeader = () => {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  
  if (!keyId || !keySecret) {
    throw new Error("Razorpay API keys are not configured properly.");
  }
  
  return "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
};

export const createRazorpayOrder = createServerFn({ method: 'POST' })
  .validator((data: { amountInPaise: number; receiptId: string }) => data)
  .handler(async ({ data }) => {
    const { amountInPaise, receiptId } = data;
    
    const response = await fetch(`${RAZORPAY_API}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": getRazorpayAuthHeader(),
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: receiptId,
        payment_capture: 1 // Auto capture
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Razorpay Order Creation Failed:", errorData);
      throw new Error(errorData.error?.description || "Failed to create Razorpay order");
    }

    const order = await response.json();
    return { orderId: order.id as string };
  });

export const verifyAndSaveOrder = createServerFn({ method: 'POST' })
  .validator((data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    orderDetails: {
      customer_id: string;
      customer_name: string;
      email: string;
      phone: string;
      address: any;
      items: any;
      subtotal: number;
      shipping: number;
      total: number;
      payment_method: string;
    };
  }) => data)
  .handler(async ({ data }) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderDetails } = data;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      throw new Error("Razorpay key secret not configured");
    }

    // Verify signature using Node Crypto
    const crypto = await import("crypto");
    const hmac = crypto.createHmac("sha256", keySecret);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest("hex");

    if (generated_signature !== razorpay_signature) {
      throw new Error("Payment signature verification failed");
    }

    // Insert order into Supabase
    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        customer_id: orderDetails.customer_id,
        customer_name: orderDetails.customer_name,
        email: orderDetails.email,
        phone: orderDetails.phone,
        address: orderDetails.address,
        items: orderDetails.items,
        subtotal: orderDetails.subtotal,
        shipping: orderDetails.shipping,
        total: orderDetails.total,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment_method: orderDetails.payment_method,
        status: "Processing"
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to save order to database:", error);
      throw new Error("Payment successful, but failed to save order.");
    }

    // --- WhatsApp Notification via CallMeBot ---
    try {
      const callMeBotPhone = process.env.CALLMEBOT_PHONE;
      const callMeBotApiKey = process.env.CALLMEBOT_API_KEY;

      if (callMeBotPhone && callMeBotApiKey && callMeBotPhone !== "your_phone_number_with_country_code") {
        // Format the message
        let message = `*🔔 NEW ORDER RECEIVED!* %0A`;
        message += `*Order ID:* ${order.id.slice(0, 8)}... %0A`;
        message += `*Amount:* ₹${orderDetails.total} %0A`;
        message += `*Payment:* Razorpay %0A%0A`;
        
        message += `*📦 Items:* %0A`;
        if (Array.isArray(orderDetails.items)) {
          orderDetails.items.forEach((item: any) => {
            message += `- ${item.quantity}x ${item.name} `;
            if (item.selectedSize) message += `(Size: ${item.selectedSize})`;
            message += `%0A`;
          });
        }
        
        message += `%0A*📍 Delivery Address:* %0A`;
        message += `${orderDetails.customer_name} %0A`;
        if (orderDetails.address) {
          message += `${orderDetails.address.line1} %0A`;
          if (orderDetails.address.line2) message += `${orderDetails.address.line2} %0A`;
          message += `${orderDetails.address.city}, ${orderDetails.address.state} ${orderDetails.address.pincode} %0A`;
        }
        message += `Phone: ${orderDetails.phone} %0A`;

        // Call the API
        const url = `https://api.callmebot.com/whatsapp.php?phone=${callMeBotPhone}&text=${message}&apikey=${callMeBotApiKey}`;
        await fetch(url);
        console.log("WhatsApp notification sent via CallMeBot.");
      }
    } catch (waError) {
      // Don't fail the order if the WhatsApp message fails
      console.error("Failed to send WhatsApp notification:", waError);
    }

    return { success: true, orderId: order.id };
  });
