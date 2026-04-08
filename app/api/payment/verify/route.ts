import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Registration from "@/models/Registration";
import { verifySignature } from "@/lib/razorpay";
import { sendSMS } from "@/lib/twilio";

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

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    registrationId,
  } = data;

  if (
    typeof razorpay_order_id !== "string" ||
    razorpay_order_id.trim() === ""
  ) {
    return NextResponse.json(
      { error: "razorpay_order_id is required" },
      { status: 400 },
    );
  }
  if (
    typeof razorpay_payment_id !== "string" ||
    razorpay_payment_id.trim() === ""
  ) {
    return NextResponse.json(
      { error: "razorpay_payment_id is required" },
      { status: 400 },
    );
  }
  if (
    typeof razorpay_signature !== "string" ||
    razorpay_signature.trim() === ""
  ) {
    return NextResponse.json(
      { error: "razorpay_signature is required" },
      { status: 400 },
    );
  }
  if (
    typeof registrationId !== "string" ||
    !mongoose.Types.ObjectId.isValid(registrationId.trim())
  ) {
    return NextResponse.json(
      { error: "registrationId is required and must be a valid ObjectId" },
      { status: 400 },
    );
  }

  const orderId = razorpay_order_id.trim();
  const paymentId = razorpay_payment_id.trim();
  const signature = razorpay_signature.trim();
  const regId = registrationId.trim();

  const isValid = verifySignature({ orderId, paymentId, signature });
  if (!isValid) {
    return NextResponse.json(
      { error: "Payment signature verification failed" },
      { status: 400 },
    );
  }

  try {
    await connectDB();

    const updated = await Registration.findOneAndUpdate(
      { _id: regId, paymentStatus: "pending", razorpayOrderId: orderId },
      {
        paymentStatus: "paid",
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
      },
      { new: true },
    ).populate<{ area: { name: string } | null }>("area", "name");

    if (!updated) {
      const existing = (await Registration.findById(regId)
        .select("paymentStatus razorpayOrderId")
        .lean()) as { paymentStatus: string; razorpayOrderId?: string } | null;

      if (!existing) {
        return NextResponse.json(
          { error: "Registration not found" },
          { status: 404 },
        );
      }

      if (
        existing.paymentStatus === "paid" &&
        existing.razorpayOrderId === orderId
      ) {
        return NextResponse.json({ success: true, alreadyProcessed: true });
      }

      return NextResponse.json(
        { error: "Invalid payment data" },
        { status: 400 },
      );
    }

    if (!updated.smsSent) {
      try {
        const fee = updated.registrationFee ?? DEFAULT_FEE;
        const areaName =
          updated.area && typeof updated.area === "object" && "name" in updated.area
            ? (updated.area as { name: string }).name
            : "your area";
        const regIdShort = String(updated._id).slice(-8).toUpperCase();

        const message =
          `Welcome to Karungallur Premier League! 🏏\n\n` +
          `Dear ${updated.playerName},\n` +
          `Your registration is confirmed!\n\n` +
          `👤 Name: ${updated.playerName}\n` +
          `🎂 Age: ${updated.playerAge} yrs\n` +
          `📍 Area: ${areaName}\n` +
          `💳 Fee Paid: ₹${fee}\n` +
          `🆔 Reg ID: ${regIdShort}\n\n` +
          `We are excited to have you on the field. ` +
          `Best of luck for the tournament!\n\n` +
          `- KPL Team`;

        await sendSMS(`+91${updated.phoneNumber}`, message);
        await Registration.findByIdAndUpdate(updated._id, { smsSent: true });
      } catch {
        // SMS failure is non-fatal — payment is already confirmed
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed. Please contact support." },
      { status: 500 },
    );
  }
}
