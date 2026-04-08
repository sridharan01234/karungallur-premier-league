import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Registration from "@/models/Registration";
import Settings from "@/models/Settings";
import { createOrder } from "@/lib/razorpay";

const DEFAULT_FEE = 200;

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

  if (
    typeof data.registrationId !== "string" ||
    !mongoose.Types.ObjectId.isValid(data.registrationId.trim())
  ) {
    return NextResponse.json(
      { error: "registrationId is required and must be a valid ObjectId" },
      { status: 400 },
    );
  }

  const registrationId = data.registrationId.trim();

  try {
    await connectDB();

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 },
      );
    }
    if (registration.paymentStatus !== "pending") {
      return NextResponse.json(
        { error: "Payment already processed for this registration" },
        { status: 409 },
      );
    }

    const feeSetting = await Settings.findOne({
      key: "registrationFee",
    }).lean();
    const fee =
      typeof feeSetting?.value === "number" ? feeSetting.value : DEFAULT_FEE;

    const order = await createOrder(fee, registrationId);

    registration.razorpayOrderId = order.id;
    registration.registrationFee = fee;
    await registration.save();

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create payment order. Please try again." },
      { status: 500 },
    );
  }
}
