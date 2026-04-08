"use client";
import FeeSettings from "@/components/admin/FeeSettings";

export default function AdminSettingsPage() {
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
        Settings
      </h1>
      <FeeSettings />
    </div>
  );
}
