"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import PaymentButton from "@/components/PaymentButton";

interface RegistrationSummary {
  playerName: string;
  playerAge: number;
  phoneNumber: string;
  areaName: string;
}

interface FeeResponse {
  fee: number;
}

function PaymentContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [summary, setSummary] = useState<RegistrationSummary | null>(null);
  const [fee, setFee] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/payment/fee")
      .then((res) => res.json() as Promise<FeeResponse>)
      .then((data) => setFee(data.fee))
      .catch(() => setFee(200));
  }, []);

  useEffect(() => {
    if (!id) return;
    const raw = sessionStorage.getItem(`reg_summary_${id}`);
    if (raw) {
      try {
        setSummary(JSON.parse(raw) as RegistrationSummary);
      } catch {
        /* ignore */
      }
    }
  }, [id]);

  if (!id) {
    return (
      <div style={{ textAlign: "center", padding: "24px 0" }}>
        <p style={{ color: "#f87171", marginBottom: "16px", fontSize: "14px" }}>
          Invalid payment link. Please register again.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 20px",
            background: "#5e6ad2",
            color: "#fff",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          Go to Registration
        </Link>
      </div>
    );
  }

  const summaryRow = (label: string, value: string | number) => (
    <div
      key={label}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 0",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <span style={{ fontSize: "13px", color: "#8a8f98" }}>{label}</span>
      <span style={{ fontSize: "14px", fontWeight: 500, color: "#f7f8f8" }}>
        {value}
      </span>
    </div>
  );

  return (
    <div>
      <h1
        style={{
          fontSize: "24px",
          fontWeight: 600,
          color: "#f7f8f8",
          marginBottom: "24px",
          letterSpacing: "-0.576px",
        }}
      >
        Complete Your Payment
      </h1>

      {summary ? (
        <div
          style={{
            marginBottom: "20px",
            borderRadius: "8px",
            padding: "16px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#62666d",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "12px",
            }}
          >
            Registration Summary
          </p>
          {summaryRow("Player Name", summary.playerName)}
          {summaryRow("Age", summary.playerAge)}
          {summaryRow("Phone", summary.phoneNumber)}
          {summaryRow("Area", summary.areaName)}
        </div>
      ) : (
        <div
          style={{
            marginBottom: "20px",
            borderRadius: "8px",
            padding: "16px",
            background: "rgba(94,106,210,0.08)",
            border: "1px solid rgba(94,106,210,0.2)",
          }}
        >
          <span style={{ fontSize: "13px", color: "#7170ff", fontWeight: 500 }}>
            Registration ID:{" "}
          </span>
          <span
            style={{
              fontSize: "13px",
              fontFamily: "monospace",
              color: "#d0d6e0",
              wordBreak: "break-all",
            }}
          >
            {id}
          </span>
        </div>
      )}

      <div
        style={{
          marginBottom: "20px",
          borderRadius: "8px",
          padding: "16px",
          background: "rgba(16,185,129,0.08)",
          border: "1px solid rgba(16,185,129,0.2)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: "14px", color: "#d0d6e0", fontWeight: 500 }}>
          Registration Fee
        </span>
        <span
          style={{
            fontSize: "28px",
            fontWeight: 600,
            color: "#10b981",
            letterSpacing: "-0.576px",
          }}
        >
          {fee !== null ? `₹${fee}` : "…"}
        </span>
      </div>

      <PaymentButton
        registrationId={id}
        playerName={summary?.playerName ?? ""}
        phoneNumber={summary?.phoneNumber ?? ""}
      />

      <p
        style={{
          marginTop: "16px",
          fontSize: "11px",
          textAlign: "center",
          color: "#62666d",
        }}
      >
        Secured by Razorpay · Your payment information is encrypted
      </p>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "#08090a" }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          borderRadius: "12px",
          padding: "32px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "rgba(0,0,0,0.4) 0px 2px 4px",
        }}
      >
        {/* League badge */}
        <div
          style={{
            marginBottom: "24px",
            paddingBottom: "24px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "rgba(94,106,210,0.15)",
              border: "1px solid rgba(113,112,255,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="#7170ff"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <div>
            <p
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#f7f8f8",
                letterSpacing: "-0.165px",
              }}
            >
              Karungallur Premier League
            </p>
            <p style={{ fontSize: "12px", color: "#62666d" }}>Payment Portal</p>
          </div>
        </div>
        <Suspense
          fallback={
            <div
              style={{
                textAlign: "center",
                padding: "40px 0",
                color: "#8a8f98",
                fontSize: "14px",
              }}
            >
              Loading payment details…
            </div>
          }
        >
          <PaymentContent />
        </Suspense>
      </div>
    </main>
  );
}
