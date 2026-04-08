"use client";
import RegistrationsTable from "@/components/admin/RegistrationsTable";

export default function AdminDashboardPage() {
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
        Registrations
      </h1>
      <RegistrationsTable />
    </div>
  );
}
