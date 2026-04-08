import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Area from "@/models/Area";

const SEED_AREAS = ["Karungallur", "Kolathur", "Mettur"];

export async function GET(): Promise<NextResponse> {
  try {
    await connectDB();

    const count = await Area.countDocuments();
    if (count === 0) {
      await Area.insertMany(SEED_AREAS.map((name) => ({ name })));
    }

    const areas = await Area.find({}, { _id: 1, name: 1 })
      .sort({ name: 1 })
      .lean();
    return NextResponse.json(areas);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch areas" },
      { status: 500 },
    );
  }
}
