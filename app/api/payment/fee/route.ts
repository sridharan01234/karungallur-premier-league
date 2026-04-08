import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { connectDB } from "@/lib/db";
import Settings from "@/models/Settings";

const DEFAULT_FEE = 200;

export async function GET(): Promise<NextResponse> {
  try {
    await connectDB();
    const feeSetting = await Settings.findOne({
      key: "registrationFee",
    }).lean();
    const fee =
      typeof feeSetting?.value === "number" ? feeSetting.value : DEFAULT_FEE;
    return NextResponse.json({ fee });
  } catch {
    return NextResponse.json({ fee: DEFAULT_FEE });
  }
}
