import RegistrationForm from "@/components/RegistrationForm";

export default function HomePage() {
  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #08090a 0%, #0f1011 100%)",
      }}
    >
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-5"
            style={{
              background: "rgba(94,106,210,0.15)",
              border: "1px solid rgba(113,112,255,0.3)",
            }}
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="#7170ff"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <h1
            className="text-4xl font-semibold mb-2"
            style={{
              color: "#f7f8f8",
              letterSpacing: "-1.056px",
              lineHeight: "1.0",
            }}
          >
            Karungallur
            <br />
            Premier League
          </h1>
          <p
            className="text-base"
            style={{ color: "#8a8f98", lineHeight: "1.6" }}
          >
            Register your player details below to join the tournament
          </p>
        </div>

        {/* Form Card */}
        <div
          className="rounded-xl p-8"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "rgba(0,0,0,0.4) 0px 2px 4px",
          }}
        >
          <RegistrationForm />
        </div>

        <p className="mt-6 text-center text-xs" style={{ color: "#62666d" }}>
          Karungallur Premier League · Official Player Registration
        </p>
      </div>
    </main>
  );
}
