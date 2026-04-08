import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const apiKeySid = process.env.TWILIO_API_KEY_SID!;
const apiKeySecret = process.env.TWILIO_API_KEY_SECRET!;
const fromNumber = process.env.TWILIO_FROM_NUMBER!;

export async function sendSMS(to: string, body: string): Promise<void> {
  const client = twilio(apiKeySid, apiKeySecret, { accountSid });
  await client.messages.create({ body, from: fromNumber, to });
}
