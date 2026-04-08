"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            background: "rgba(16,185,129,0.15)",
            border: "1px solid rgba(16,185,129,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="36"
            height="36"
            fill="none"
            stroke="#10b981"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      </div>

      <h1
        style={{
          fontSize: "28px",
          fontWeight: 600,
          color: "#f7f8f8",
          marginBottom: "12px",
          letterSpacing: "-0.704px",
        }}
      >
        Registration Successful!
      </h1>
      <p
        style={{
          fontSize: "15px",
          color: "#8a8f98",
          marginBottom: "8px",
          lineHeight: 1.6,
        }}
      >
        Your player registration has been confirmed.
      </p>
      <p
        style={{
          fontSize: "15px",
          color: "#8a8f98",
          marginBottom: "32px",
          lineHeight: 1.6,
        }}
      >
        A confirmation SMS has been sent to your registered phone number.
      </p>

      {id && (
        <div
          style={{
            marginBottom: "32px",
            borderRadius: "8px",
            padding: "16px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.08)",
            textAlign: "left",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#62666d",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "6px",
            }}
          >
            Registration ID
          </p>
          <p
            style={{
              fontFamily: "monospace",
              fontSize: "13px",
              fontWeight: 600,
              color: "#d0d6e0",
              wordBreak: "break-all",
            }}
          >
            {id}
          </p>
          <p style={{ marginTop: "8px", fontSize: "12px", color: "#62666d" }}>
            Please save this ID for future reference.
          </p>
        </div>
      )}

      <Link
        href="/"
        style={{
          display: "inline-block",
          padding: "11px 24px",
          background: "#5e6ad2",
          color: "#fff",
          borderRadius: "6px",
          fontSize: "15px",
          fontWeight: 500,
          textDecoration: "none",
          letterSpacing: "-0.165px",
        }}
      >
        Register Another Player
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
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
        {/* League Header */}
        <div
          style={{
            marginBottom: "24px",
            paddingBottom: "24px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#8a8f98",
              letterSpacing: "-0.13px",
            }}
          >
            Karungallur Premier League
          </p>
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
              Loading…
            </div>
          }
        >
          <SuccessContent />
        </Suspense>
      </div>
    </main>
  );
}
