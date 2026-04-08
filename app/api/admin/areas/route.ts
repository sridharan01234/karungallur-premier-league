import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Area from "@/models/Area";

export async function GET(): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const areas = await Area.find({}).sort({ name: 1 }).lean();
    return NextResponse.json(areas);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch areas" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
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
  if (typeof data.name !== "string" || data.name.trim() === "") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  const name = data.name.trim();

  try {
    await connectDB();
    const area = await Area.create({ name });
    return NextResponse.json(area, { status: 201 });
  } catch (err) {
    const mongoErr = err as { code?: number };
    if (mongoErr.code === 11000) {
      return NextResponse.json(
        { error: "An area with this name already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Failed to create area" },
      { status: 500 },
    );
  }
}
