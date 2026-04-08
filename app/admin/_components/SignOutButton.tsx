"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      style={{
        fontSize: "13px",
        padding: "6px 12px",
        background: "rgba(255,255,255,0.04)",
        color: "#d0d6e0",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "6px",
        cursor: "pointer",
        transition: "background 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.04)";
      }}
    >
      Sign Out
    </button>
  );
}
