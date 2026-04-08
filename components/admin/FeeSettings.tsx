"use client";

import { useEffect, useState } from "react";

interface FeeResponse {
  fee?: number;
  error?: string;
}

export default function FeeSettings() {
  const [currentFee, setCurrentFee] = useState<number | null>(null);
  const [newFee, setNewFee] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch settings");
        return res.json() as Promise<FeeResponse>;
      })
      .then((data) => {
        if (data.fee != null) {
          setCurrentFee(data.fee);
          setNewFee(String(data.fee));
        }
        setLoading(false);
      })
      .catch(() => {
        setFetchError("Failed to load settings. Please refresh the page.");
        setLoading(false);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fee = Number(newFee);
    if (!Number.isFinite(fee) || fee <= 0 || !Number.isInteger(fee)) {
      setSaveError("Fee must be a positive whole number");
      return;
    }
    setSaveError("");
    setSuccessMsg("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fee }),
      });
      const data = (await res.json()) as FeeResponse;
      if (!res.ok) {
        setSaveError(data.error ?? "Failed to update settings.");
        return;
      }
      const updated = data.fee ?? fee;
      setCurrentFee(updated);
      setNewFee(String(updated));
      setSuccessMsg("Registration fee updated successfully!");
    } catch {
      setSaveError("Failed to update settings. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px",
    color: "#f7f8f8",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
  };

  if (loading) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "64px 0",
          color: "#8a8f98",
          fontSize: "14px",
        }}
      >
        Loading settings…
      </div>
    );
  }

  if (fetchError) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "64px 0",
          color: "#f87171",
          fontSize: "14px",
        }}
      >
        {fetchError}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "440px" }}>
      <div
        style={{
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.02)",
          padding: "24px",
        }}
      >
        <h2
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#f7f8f8",
            marginBottom: "4px",
          }}
        >
          Registration Fee
        </h2>
        <p style={{ fontSize: "13px", color: "#8a8f98", marginBottom: "24px" }}>
          This fee will be charged for each new player registration.
        </p>

        {currentFee !== null && (
          <div
            style={{
              marginBottom: "24px",
              borderRadius: "8px",
              padding: "16px",
              background: "rgba(94,106,210,0.08)",
              border: "1px solid rgba(94,106,210,0.2)",
            }}
          >
            <p
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "#62666d",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              Current Fee
            </p>
            <p
              style={{
                fontSize: "36px",
                fontWeight: 600,
                color: "#7170ff",
                letterSpacing: "-0.8px",
                margin: 0,
              }}
            >
              ₹{currentFee}
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <div>
            <label
              htmlFor="fee"
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: 500,
                color: "#d0d6e0",
              }}
            >
              New Fee (₹)
            </label>
            <input
              id="fee"
              type="number"
              value={newFee}
              onChange={(e) => setNewFee(e.target.value)}
              step={1}
              placeholder="e.g. 200"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = "#7170ff";
                e.target.style.boxShadow = "0 0 0 2px rgba(113,112,255,0.15)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(255,255,255,0.08)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {saveError && (
            <div
              style={{
                borderRadius: "6px",
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                padding: "12px",
                fontSize: "13px",
                color: "#f87171",
              }}
            >
              {saveError}
            </div>
          )}

          {successMsg && (
            <div
              style={{
                borderRadius: "6px",
                background: "rgba(16,185,129,0.08)",
                border: "1px solid rgba(16,185,129,0.2)",
                padding: "12px",
                fontSize: "13px",
                color: "#10b981",
              }}
            >
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              width: "100%",
              padding: "11px 16px",
              background: saving ? "rgba(94,106,210,0.4)" : "#5e6ad2",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              fontSize: "15px",
              fontWeight: 500,
              cursor: saving ? "not-allowed" : "pointer",
              transition: "background 0.2s",
              letterSpacing: "-0.165px",
            }}
          >
            {saving ? "Saving…" : "Update Fee"}
          </button>
        </form>
      </div>
    </div>
  );
}
