import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Registration from "@/models/Registration";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
): Promise<NextResponse | Response> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  try {
    await connectDB();
    const registration = await Registration.findById(id)
      .select("photoData")
      .lean<{ photoData: string }>();

    if (!registration?.photoData) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    const photoMatch = registration.photoData.match(
      /^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/,
    );
    if (!photoMatch || !photoMatch[1] || !photoMatch[2]) {
      return NextResponse.json(
        { error: "Invalid photo data" },
        { status: 500 },
      );
    }

    const mimeType = photoMatch[1];
    const base64Data = photoMatch[2];
    const buffer = Buffer.from(base64Data, "base64");

    return new Response(buffer, {
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch photo" },
      { status: 500 },
    );
  }
}
