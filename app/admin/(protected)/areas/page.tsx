"use client";
import AreaManager from "@/components/admin/AreaManager";

export default function AdminAreasPage() {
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
        Manage Areas
      </h1>
      <AreaManager />
    </div>
  );
}
