"use client";

import { useEffect, useState } from "react";

interface PopulatedArea {
  _id: string;
  name: string;
}

interface Registration {
  _id: string;
  playerName: string;
  playerAge: number;
  phoneNumber: string;
  maskedAadhaar: string;
  area: PopulatedArea;
  paymentStatus: "pending" | "paid" | "failed";
  registrationFee?: number;
  createdAt: string;
}

const STATUS_BADGE: Record<Registration["paymentStatus"], React.CSSProperties> =
  {
    paid: {
      background: "rgba(16,185,129,0.15)",
      color: "#10b981",
      border: "1px solid rgba(16,185,129,0.3)",
    },
    pending: {
      background: "rgba(113,112,255,0.15)",
      color: "#7170ff",
      border: "1px solid rgba(113,112,255,0.3)",
    },
    failed: {
      background: "rgba(239,68,68,0.1)",
      color: "#f87171",
      border: "1px solid rgba(239,68,68,0.2)",
    },
  };

export default function RegistrationsTable() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/registrations")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch registrations");
        return res.json() as Promise<Registration[]>;
      })
      .then((data) => {
        setRegistrations(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load registrations. Please refresh the page.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "64px 0", color: "#8a8f98" }}>
        <div
          style={{
            display: "inline-block",
            width: "20px",
            height: "20px",
            border: "2px solid #5e6ad2",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
            marginBottom: "12px",
          }}
        />
        <p style={{ fontSize: "14px" }}>Loading registrations…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "64px 0" }}>
        <p style={{ color: "#f87171", fontSize: "14px" }}>{error}</p>
      </div>
    );
  }

  if (registrations.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "64px 0",
          borderRadius: "8px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <p style={{ fontSize: "15px", fontWeight: 500, color: "#d0d6e0" }}>
          No registrations yet
        </p>
        <p style={{ fontSize: "13px", marginTop: "4px", color: "#8a8f98" }}>
          Registrations will appear here once players sign up.
        </p>
      </div>
    );
  }

  const thStyle: React.CSSProperties = {
    padding: "10px 16px",
    textAlign: "left",
    fontSize: "11px",
    fontWeight: 600,
    color: "#62666d",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    whiteSpace: "nowrap",
  };

  const tdStyle: React.CSSProperties = {
    padding: "12px 16px",
    fontSize: "13px",
    color: "#d0d6e0",
    whiteSpace: "nowrap",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  };

  return (
    <div
      style={{
        borderRadius: "8px",
        border: "1px solid rgba(255,255,255,0.08)",
        background: "#0f1011",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <p style={{ fontSize: "13px", color: "#62666d" }}>
          {registrations.length} registration
          {registrations.length !== 1 ? "s" : ""}
        </p>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ minWidth: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.04)" }}>
              {[
                "Photo",
                "Player Name",
                "Age",
                "Phone",
                "Aadhaar",
                "Area",
                "Status",
                "Fee",
                "Registered On",
              ].map((heading) => (
                <th key={heading} style={thStyle}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {registrations.map((reg) => (
              <tr
                key={reg._id}
                style={{ transition: "background 0.15s" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLTableRowElement).style.background =
                    "rgba(255,255,255,0.03)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLTableRowElement).style.background =
                    "transparent";
                }}
              >
                <td style={tdStyle}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/admin/registrations/${reg._id}/photo`}
                    alt="Player photo"
                    width={36}
                    height={36}
                    loading="lazy"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                </td>
                <td style={{ ...tdStyle, color: "#f7f8f8", fontWeight: 500 }}>
                  {reg.playerName}
                </td>
                <td style={tdStyle}>{reg.playerAge}</td>
                <td style={tdStyle}>{reg.phoneNumber}</td>
                <td
                  style={{
                    ...tdStyle,
                    fontFamily: "monospace",
                    color: "#8a8f98",
                  }}
                >
                  {reg.maskedAadhaar}
                </td>
                <td style={tdStyle}>{reg.area?.name ?? "—"}</td>
                <td style={tdStyle}>
                  <span
                    style={{
                      display: "inline-flex",
                      padding: "2px 8px",
                      borderRadius: "20px",
                      fontSize: "11px",
                      fontWeight: 600,
                      ...STATUS_BADGE[reg.paymentStatus],
                    }}
                  >
                    {reg.paymentStatus.charAt(0).toUpperCase() +
                      reg.paymentStatus.slice(1)}
                  </span>
                </td>
                <td style={tdStyle}>
                  {reg.registrationFee != null
                    ? `₹${reg.registrationFee}`
                    : "—"}
                </td>
                <td style={{ ...tdStyle, color: "#62666d" }}>
                  {new Date(reg.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
