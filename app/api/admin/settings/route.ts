import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Settings from "@/models/Settings";

const FEE_KEY = "registrationFee";
const DEFAULT_FEE = 200;

export async function GET(): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const setting = await Settings.findOne({ key: FEE_KEY }).lean();
    const fee =
      typeof setting?.value === "number" ? setting.value : DEFAULT_FEE;
    return NextResponse.json({ fee });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
  const fee = Number(data.fee);
  if (!Number.isFinite(fee) || fee <= 0) {
    return NextResponse.json(
      { error: "fee must be a positive number" },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    await Settings.findOneAndUpdate(
      { key: FEE_KEY },
      { key: FEE_KEY, value: fee },
      { upsert: true, new: true },
    );
    return NextResponse.json({ fee });
  } catch {
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 },
    );
  }
}
