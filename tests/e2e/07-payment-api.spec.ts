import { test, expect } from '@playwright/test';
import crypto from 'crypto';

// Helper: compute a valid Razorpay HMAC signature (for testing the verifier)
function computeSignature(orderId: string, paymentId: string, secret: string): string {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(`${orderId}|${paymentId}`);
  return hmac.digest('hex');
}

test.describe('Payment API', () => {
  test('GET /api/payment/fee returns 200 with fee number', async ({ page }) => {
    const res = await page.request.get('/api/payment/fee');
    expect(res.status()).toBe(200);
    const body = await res.json() as { fee: number };
    expect(typeof body.fee).toBe('number');
    expect(body.fee).toBeGreaterThan(0);
  });

  test('POST /api/payment/create-order returns 400 for missing registrationId', async ({ page }) => {
    const res = await page.request.post('/api/payment/create-order', {
      data: {},
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/payment/create-order returns 404 for nonexistent registrationId', async ({ page }) => {
    const res = await page.request.post('/api/payment/create-order', {
      data: { registrationId: '000000000000000000000000' },
    });
    expect(res.status()).toBe(404);
  });

  test('POST /api/payment/verify returns 400 for missing fields', async ({ page }) => {
    const res = await page.request.post('/api/payment/verify', {
      data: {},
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/payment/verify returns 400 for invalid/tampered signature', async ({ page }) => {
    const res = await page.request.post('/api/payment/verify', {
      data: {
        razorpay_order_id: 'order_fake123',
        razorpay_payment_id: 'pay_fake123',
        razorpay_signature: 'invalidsignature',
        registrationId: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/signature verification failed|invalid.*signature/i);
  });
});

test.describe('Payment Flow — End to End (pending registration)', () => {
  test('creates a pending registration and verifies the payment page loads', async ({ page }) => {
    // Use raw API to create a pending registration
    const photoB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const uniqueAadhaar = `8${Date.now().toString().slice(-11)}`;

    // First get a valid area ID
    const areasRes = await page.request.get('/api/areas');
    const areas = await areasRes.json() as Array<{ _id: string; name: string }>;
    expect(areas.length).toBeGreaterThan(0);
    const areaId = areas[0]._id;

    const regRes = await page.request.post('/api/register', {
      data: {
        playerName: 'Payment Test Player',
        playerAge: 20,
        aadhaarNumber: uniqueAadhaar,
        phoneNumber: '9876543210',
        photoData: `data:image/png;base64,${photoB64}`,
        area: areaId,
      },
    });
    expect(regRes.status()).toBe(201);
    const regBody = await regRes.json() as { registrationId: string };
    expect(regBody.registrationId).toBeTruthy();

    // Inject sessionStorage then navigate to payment page
    await page.goto('/');
    await page.evaluate(
      ({ id, summary }) => sessionStorage.setItem(`reg_summary_${id}`, JSON.stringify(summary)),
      {
        id: regBody.registrationId,
        summary: { playerName: 'Payment Test Player', playerAge: 20, phoneNumber: '9876543210', areaName: areas[0].name },
      }
    );
    await page.goto(`/payment?id=${regBody.registrationId}`);

    // Payment page should show the player name and fee
    await expect(page.getByText('Payment Test Player', { exact: false })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/₹/)).toBeVisible({ timeout: 10000 });

    // Pay Now button should be present (Razorpay SDK may not load in headless but button should appear)
    await expect(page.getByRole('button', { name: /pay now/i })).toBeVisible({ timeout: 15000 });
  });
});
