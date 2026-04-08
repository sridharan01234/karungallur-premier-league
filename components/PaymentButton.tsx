"use client";

import Script from "next/script";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface PaymentButtonProps {
  registrationId: string;
  playerName: string;
  phoneNumber: string;
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    contact: string;
  };
  theme: { color: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal: {
    ondismiss: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface CreateOrderResponse {
  orderId?: string;
  amount?: number;
  currency?: string;
  keyId?: string;
  error?: string;
}

interface VerifyResponse {
  error?: string;
}

export default function PaymentButton({
  registrationId,
  playerName,
  phoneNumber,
}: PaymentButtonProps) {
  const router = useRouter();
  const [sdkReady, setSdkReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePayNow() {
    if (!sdkReady) {
      setError(
        "Payment SDK is still loading. Please wait a moment and try again.",
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId }),
      });

      const orderData = (await orderRes.json()) as CreateOrderResponse;

      if (!orderRes.ok || !orderData.orderId) {
        setError(
          orderData.error ??
            "Failed to create payment order. Please try again.",
        );
        setLoading(false);
        return;
      }

      const options: RazorpayOptions = {
        key: orderData.keyId ?? "",
        amount: orderData.amount ?? 0,
        currency: orderData.currency ?? "INR",
        name: "Karungallur Premier League",
        description: "Tournament Registration Fee",
        order_id: orderData.orderId,
        prefill: {
          name: playerName,
          contact: phoneNumber,
        },
        theme: { color: "#5e6ad2" },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                registrationId,
              }),
            });

            const verifyData = (await verifyRes.json()) as VerifyResponse;

            if (!verifyRes.ok) {
              setError(
                verifyData.error ??
                  "Payment verification failed. Please contact support.",
              );
              setLoading(false);
              return;
            }

            router.push(`/payment-success?id=${registrationId}`);
          } catch {
            setError(
              "Payment verification failed. Please contact support with your registration ID.",
            );
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setError("Payment was cancelled. You can try again when ready.");
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setError("Something went wrong initiating payment. Please try again.");
      setLoading(false);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onLoad={() => setSdkReady(true)}
      />

      {error && (
        <div
          style={{
            marginBottom: "16px",
            borderRadius: "6px",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            padding: "12px",
            fontSize: "13px",
            color: "#f87171",
          }}
        >
          {error}
        </div>
      )}

      <button
        onClick={handlePayNow}
        disabled={loading || !sdkReady}
        style={{
          width: "100%",
          padding: "11px 16px",
          background: loading || !sdkReady ? "rgba(94,106,210,0.4)" : "#5e6ad2",
          color: "#ffffff",
          border: "none",
          borderRadius: "6px",
          fontSize: "15px",
          fontWeight: 500,
          cursor: loading || !sdkReady ? "not-allowed" : "pointer",
          transition: "background 0.2s",
          letterSpacing: "-0.165px",
        }}
      >
        {loading ? "Processing…" : "Pay Now"}
      </button>
    </>
  );
}
