import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import SignOutButton from "../_components/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  return (
    <div style={{ minHeight: "100vh", background: "#08090a" }}>
      <nav
        style={{
          background: "#0f1011",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "52px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginRight: "16px",
              }}
            >
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#f7f8f8",
                  letterSpacing: "-0.182px",
                }}
              >
                KPL
              </span>
              <span
                style={{
                  fontSize: "11px",
                  padding: "1px 6px",
                  borderRadius: "4px",
                  background: "rgba(94,106,210,0.2)",
                  color: "#7170ff",
                  fontWeight: 500,
                  border: "1px solid rgba(113,112,255,0.2)",
                }}
              >
                Admin
              </span>
            </div>
            <Link
              href="/admin"
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#8a8f98",
                textDecoration: "none",
                padding: "6px 10px",
                borderRadius: "6px",
                transition: "color 0.2s",
              }}
            >
              Registrations
            </Link>
            <Link
              href="/admin/areas"
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#8a8f98",
                textDecoration: "none",
                padding: "6px 10px",
                borderRadius: "6px",
                transition: "color 0.2s",
              }}
            >
              Areas
            </Link>
            <Link
              href="/admin/settings"
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#8a8f98",
                textDecoration: "none",
                padding: "6px 10px",
                borderRadius: "6px",
                transition: "color 0.2s",
              }}
            >
              Settings
            </Link>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {session.user?.name && (
              <span style={{ fontSize: "13px", color: "#62666d" }}>
                {session.user.name}
              </span>
            )}
            <SignOutButton />
          </div>
        </div>
      </nav>
      <main
        style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" }}
      >
        {children}
      </main>
    </div>
  );
}
