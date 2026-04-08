import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Registration from "@/models/Registration";
import Area from "@/models/Area";

const PHONE_REGEX = /^[6-9][0-9]{9}$/;
const AADHAAR_REGEX = /^[0-9]{12}$/;
const MAX_PHOTO_BYTES = 102400;

function calcBase64DecodedSize(base64: string): number {
  const padding = (base64.match(/=+$/) ?? [])[0]?.length ?? 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const data = body as Record<string, unknown>;

  // --- playerName ---
  if (typeof data.playerName !== "string" || data.playerName.trim() === "") {
    return NextResponse.json(
      { error: "playerName is required" },
      { status: 400 },
    );
  }
  const playerName = data.playerName.trim();

  // --- playerAge ---
  const playerAge = Number(data.playerAge);
  if (!Number.isInteger(playerAge) || playerAge < 1 || playerAge > 120) {
    return NextResponse.json(
      { error: "playerAge must be an integer between 1 and 120" },
      { status: 400 },
    );
  }

  // --- aadhaarNumber ---
  if (
    typeof data.aadhaarNumber !== "string" ||
    !AADHAAR_REGEX.test(data.aadhaarNumber.trim())
  ) {
    return NextResponse.json(
      { error: "aadhaarNumber must be exactly 12 digits" },
      { status: 400 },
    );
  }
  const aadhaarNumber = data.aadhaarNumber.trim();

  // --- phoneNumber ---
  if (
    typeof data.phoneNumber !== "string" ||
    !PHONE_REGEX.test(data.phoneNumber.trim())
  ) {
    return NextResponse.json(
      { error: "phoneNumber must be a valid 10-digit Indian mobile number" },
      { status: 400 },
    );
  }
  const phoneNumber = data.phoneNumber.trim();

  // --- photoData ---
  const ALLOWED_PHOTO_PREFIXES = [
    "data:image/jpeg;base64,",
    "data:image/jpg;base64,",
    "data:image/png;base64,",
    "data:image/gif;base64,",
    "data:image/webp;base64,",
  ];
  if (
    typeof data.photoData !== "string" ||
    !ALLOWED_PHOTO_PREFIXES.some((prefix) =>
      (data.photoData as string).startsWith(prefix),
    )
  ) {
    return NextResponse.json(
      { error: "Photo must be a JPEG, PNG, GIF, or WebP image" },
      { status: 400 },
    );
  }
  const base64Part = data.photoData.split("base64,")[1];
  if (!base64Part) {
    return NextResponse.json(
      { error: "photoData is invalid" },
      { status: 400 },
    );
  }
  const photoBytes = calcBase64DecodedSize(base64Part);
  if (photoBytes > MAX_PHOTO_BYTES) {
    return NextResponse.json(
      { error: `Photo must be under ${MAX_PHOTO_BYTES / 1024} KB` },
      { status: 400 },
    );
  }

  // --- area ---
  if (
    typeof data.area !== "string" ||
    !mongoose.Types.ObjectId.isValid(data.area.trim())
  ) {
    return NextResponse.json(
      { error: "area must be a valid ObjectId" },
      { status: 400 },
    );
  }
  const areaId = data.area.trim();

  try {
    await connectDB();

    const areaExists = await Area.exists({ _id: areaId });
    if (!areaExists) {
      return NextResponse.json(
        { error: "Selected area does not exist" },
        { status: 400 },
      );
    }

    const registration = await Registration.create({
      playerName,
      playerAge,
      aadhaarNumber,
      phoneNumber,
      photoData: data.photoData,
      area: new mongoose.Types.ObjectId(areaId),
      paymentStatus: "pending",
    });

    return NextResponse.json(
      { registrationId: registration._id },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 },
    );
  }
}
