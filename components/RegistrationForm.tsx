"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface Area {
  _id: string;
  name: string;
}

interface FormErrors {
  playerName?: string;
  playerAge?: string;
  aadhaarNumber?: string;
  phoneNumber?: string;
  photo?: string;
  area?: string;
}

interface RegisterResponse {
  registrationId?: string;
  error?: string;
}

const inputStyle = (hasError: boolean) =>
  ({
    width: '100%',
    padding: '10px 12px',
    background: hasError ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.02)',
    border: `1px solid ${hasError ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: '6px',
    color: '#f7f8f8',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s',
  } as React.CSSProperties);

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '6px',
  fontSize: '13px',
  fontWeight: 500,
  color: '#d0d6e0',
  letterSpacing: '-0.13px',
};

const errorStyle: React.CSSProperties = {
  marginTop: '4px',
  fontSize: '12px',
  color: '#f87171',
};

export default function RegistrationForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [areas, setAreas] = useState<Area[]>([]);
  const [areasLoading, setAreasLoading] = useState(true);

  const [playerName, setPlayerName] = useState("");
  const [playerAge, setPlayerAge] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [area, setArea] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/areas")
      .then((res) => res.json())
      .then((data: Area[]) => {
        setAreas(data);
        setAreasLoading(false);
      })
      .catch(() => setAreasLoading(false));
  }, []);

  function validate(): FormErrors {
    const errs: FormErrors = {};

    const name = playerName.trim();
    if (!name) {
      errs.playerName = "Player name is required";
    } else if (name.length < 2) {
      errs.playerName = "Name must be at least 2 characters";
    } else if (name.length > 100) {
      errs.playerName = "Name must be at most 100 characters";
    }

    const age = Number(playerAge);
    if (playerAge === "") {
      errs.playerAge = "Player age is required";
    } else if (!Number.isInteger(age) || age < 1 || age > 120) {
      errs.playerAge = "Age must be an integer between 1 and 120";
    }

    if (!aadhaarNumber.trim()) {
      errs.aadhaarNumber = "Aadhaar number is required";
    } else if (!/^[0-9]{12}$/.test(aadhaarNumber.trim())) {
      errs.aadhaarNumber = "Aadhaar number must be exactly 12 digits";
    }

    if (!phoneNumber.trim()) {
      errs.phoneNumber = "Phone number is required";
    } else if (!/^[6-9][0-9]{9}$/.test(phoneNumber.trim())) {
      errs.phoneNumber =
        "Enter a valid 10-digit Indian mobile number starting with 6-9";
    }

    if (!photo) {
      errs.photo = "Player photo is required";
    } else if (!photo.type.startsWith("image/")) {
      errs.photo = "File must be an image (JPG, PNG, etc.)";
    } else if (photo.size > 102400) {
      errs.photo = "Photo must be under 100 KB";
    }

    if (!area) {
      errs.area = "Please select an area";
    }

    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    if (!photo) return;

    setSubmitting(true);

    try {
      const photoData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(photo);
      });

      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: playerName.trim(),
          playerAge: Number(playerAge),
          aadhaarNumber: aadhaarNumber.trim(),
          phoneNumber: phoneNumber.trim(),
          photoData,
          area,
        }),
      });

      const result = (await response.json()) as RegisterResponse;

      if (!response.ok || !result.registrationId) {
        setFormError(result.error ?? "Registration failed. Please try again.");
        return;
      }

      const registrationId = result.registrationId;
      const selectedArea = areas.find((a) => a._id === area);

      sessionStorage.setItem(
        `reg_summary_${registrationId}`,
        JSON.stringify({
          playerName: playerName.trim(),
          playerAge: Number(playerAge),
          phoneNumber: phoneNumber.trim(),
          areaName: selectedArea?.name ?? "",
        }),
      );

      router.push(`/payment?id=${registrationId}`);
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass = "space-y-1";

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Player Name */}
      <div className={fieldClass}>
        <label htmlFor="playerName" style={labelStyle}>Player Name <span style={{ color: '#f87171' }}>*</span></label>
        <input
          id="playerName" type="text" value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Full name"
          style={inputStyle(!!errors.playerName)}
          onFocus={(e) => { e.target.style.borderColor = '#7170ff'; e.target.style.boxShadow = '0 0 0 2px rgba(113,112,255,0.15)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors.playerName ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
        />
        {errors.playerName && <p style={errorStyle}>{errors.playerName}</p>}
      </div>

      {/* Player Age */}
      <div className={fieldClass}>
        <label htmlFor="playerAge" style={labelStyle}>Player Age <span style={{ color: '#f87171' }}>*</span></label>
        <input
          id="playerAge" type="number" value={playerAge}
          onChange={(e) => setPlayerAge(e.target.value)}
          placeholder="Age (1–120)" min={1} max={120}
          style={inputStyle(!!errors.playerAge)}
          onFocus={(e) => { e.target.style.borderColor = '#7170ff'; e.target.style.boxShadow = '0 0 0 2px rgba(113,112,255,0.15)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors.playerAge ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
        />
        {errors.playerAge && <p style={errorStyle}>{errors.playerAge}</p>}
      </div>

      {/* Aadhaar */}
      <div className={fieldClass}>
        <label htmlFor="aadhaarNumber" style={labelStyle}>Aadhaar Number <span style={{ color: '#f87171' }}>*</span></label>
        <input
          id="aadhaarNumber" type="text" value={aadhaarNumber}
          onChange={(e) => setAadhaarNumber(e.target.value)}
          placeholder="12-digit Aadhaar number" maxLength={12} inputMode="numeric"
          style={inputStyle(!!errors.aadhaarNumber)}
          onFocus={(e) => { e.target.style.borderColor = '#7170ff'; e.target.style.boxShadow = '0 0 0 2px rgba(113,112,255,0.15)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors.aadhaarNumber ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
        />
        {errors.aadhaarNumber && <p style={errorStyle}>{errors.aadhaarNumber}</p>}
      </div>

      {/* Phone */}
      <div className={fieldClass}>
        <label htmlFor="phoneNumber" style={labelStyle}>Phone Number <span style={{ color: '#f87171' }}>*</span></label>
        <input
          id="phoneNumber" type="tel" value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="10-digit mobile number" maxLength={10} inputMode="numeric"
          style={inputStyle(!!errors.phoneNumber)}
          onFocus={(e) => { e.target.style.borderColor = '#7170ff'; e.target.style.boxShadow = '0 0 0 2px rgba(113,112,255,0.15)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors.phoneNumber ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
        />
        {errors.phoneNumber && <p style={errorStyle}>{errors.phoneNumber}</p>}
      </div>

      {/* Photo */}
      <div className={fieldClass}>
        <label htmlFor="photo" style={labelStyle}>Player Photo <span style={{ color: '#f87171' }}>*</span></label>
        <input
          id="photo" type="file" accept="image/*" ref={fileInputRef}
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
          style={{
            ...inputStyle(!!errors.photo),
            cursor: 'pointer',
          }}
        />
        <p style={{ marginTop: '4px', fontSize: '11px', color: '#62666d' }}>Image files only (JPG, PNG) · Max 100 KB</p>
        {errors.photo && <p style={errorStyle}>{errors.photo}</p>}
      </div>

      {/* Area */}
      <div className={fieldClass}>
        <label htmlFor="area" style={labelStyle}>Area <span style={{ color: '#f87171' }}>*</span></label>
        <select
          id="area" value={area}
          onChange={(e) => setArea(e.target.value)}
          disabled={areasLoading}
          style={{
            ...inputStyle(!!errors.area),
            opacity: areasLoading ? 0.5 : 1,
            cursor: areasLoading ? 'not-allowed' : 'pointer',
          }}
        >
          <option value="" style={{ background: '#191a1b' }}>{areasLoading ? "Loading areas…" : "Select your area"}</option>
          {areas.map((a) => (
            <option key={a._id} value={a._id} style={{ background: '#191a1b' }}>{a.name}</option>
          ))}
        </select>
        {errors.area && <p style={errorStyle}>{errors.area}</p>}
      </div>

      {formError && (
        <div style={{ borderRadius: '6px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', fontSize: '13px', color: '#f87171' }}>
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || areasLoading}
        style={{
          width: '100%',
          padding: '11px 16px',
          background: submitting || areasLoading ? 'rgba(94,106,210,0.4)' : '#5e6ad2',
          color: '#ffffff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '15px',
          fontWeight: 500,
          cursor: submitting || areasLoading ? 'not-allowed' : 'pointer',
          transition: 'background 0.2s',
          letterSpacing: '-0.165px',
        }}
        onMouseEnter={(e) => { if (!submitting && !areasLoading) e.currentTarget.style.background = '#7170ff'; }}
        onMouseLeave={(e) => { if (!submitting && !areasLoading) e.currentTarget.style.background = '#5e6ad2'; }}
      >
        {submitting ? "Registering…" : "Register Now"}
      </button>
    </form>
  );
}
