import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Registration from "@/models/Registration";

interface RegistrationLean {
  _id: unknown;
  playerName: string;
  playerAge: number;
  aadhaarNumber: string;
  phoneNumber: string;
  area: { _id: unknown; name: string } | null;
  paymentStatus: "pending" | "paid" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  registrationFee?: number;
  smsSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export async function GET(): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const docs = await Registration.find({})
      .select("-photoData -razorpaySignature")
      .populate("area", "name")
      .sort({ createdAt: -1 })
      .lean<Array<RegistrationLean>>();

    const registrations = docs.map((doc) => {
      const last4 = doc.aadhaarNumber.slice(-4);
      const { aadhaarNumber: _unused, ...rest } = doc;
      return { ...rest, maskedAadhaar: `XXXX XXXX ${last4}` };
    });

    return NextResponse.json(registrations);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch registrations" },
      { status: 500 },
    );
  }
}
