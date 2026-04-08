import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

interface OrderResult {
  id: string;
  amount: number;
  currency: string;
}

export async function createOrder(
  amount: number,
  receipt: string,
): Promise<OrderResult> {
  const order = await razorpay.orders.create({
    amount: amount * 100,
    currency: "INR",
    receipt,
  });
  return {
    id: order.id,
    amount: order.amount as number,
    currency: order.currency,
  };
}

interface VerifyParams {
  orderId: string;
  paymentId: string;
  signature: string;
}

export function verifySignature({
  orderId,
  paymentId,
  signature,
}: VerifyParams): boolean {
  const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!);
  hmac.update(`${orderId}|${paymentId}`);
  const generatedBuf = Buffer.from(hmac.digest("hex"));
  const signatureBuf = Buffer.from(signature);
  if (generatedBuf.length !== signatureBuf.length) return false;
  return crypto.timingSafeEqual(generatedBuf, signatureBuf);
}
