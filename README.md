# Player Registration App

A full-stack Next.js application for tournament player registration with Razorpay payment integration, Twilio SMS confirmations, and an admin dashboard.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [MongoDB Setup](#mongodb-setup)
4. [Environment Variables](#environment-variables)
5. [Running Locally](#running-locally)
6. [Testing the Registration Flow](#testing-the-registration-flow)
7. [Testing Razorpay Payment (Test Mode)](#testing-razorpay-payment-test-mode)
8. [Testing the Admin Dashboard](#testing-the-admin-dashboard)
9. [API Reference](#api-reference)
10. [Edge Case Audit](#edge-case-audit)

---

## Prerequisites

| Requirement      | Version | Notes                |
| ---------------- | ------- | -------------------- |
| Node.js          | 18.17+  | LTS recommended      |
| npm              | 9+      | Bundled with Node.js |
| MongoDB          | 6+      | Local or Atlas       |
| Razorpay account | —       | Test key pair needed |
| Twilio account   | —       | Free trial works     |

---

## Installation

```bash
git clone <repo-url>
cd application
npm install
```

---

## MongoDB Setup

### Option A — Local MongoDB

1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start the service:
   ```bash
   # macOS / Linux (systemd)
   sudo systemctl start mongod
   # macOS (Homebrew)
   brew services start mongodb-community
   ```
3. Use the connection string:
   ```
   MONGODB_URI=mongodb://localhost:27017/player-registration
   ```

### Option B — MongoDB Atlas (Cloud)

1. Create a free cluster at https://cloud.mongodb.com
2. Create a database user under **Security → Database Access**
3. Allow your IP under **Security → Network Access**
4. Copy the connection string from **Connect → Drivers** and replace `<password>` and `<dbname>`:
   ```
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/player-registration?retryWrites=true&w=majority
   ```

---

## Environment Variables

Create a `.env.local` file in the project root. **Never commit this file.**

```dotenv
# ── MongoDB ───────────────────────────────────────────
MONGODB_URI=mongodb://localhost:27017/player-registration

# ── NextAuth ──────────────────────────────────────────
# Must be set to a long random string (32+ chars recommended).
# Generate one: openssl rand -base64 32
NEXTAUTH_SECRET=replace_with_a_long_random_secret

# Full URL of the app (no trailing slash). Required by NextAuth.
NEXTAUTH_URL=http://localhost:3000

# ── Admin Credentials ─────────────────────────────────
# Used to log in to the /admin dashboard.
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change_this_strong_password

# ── Razorpay ──────────────────────────────────────────
# Get these from https://dashboard.razorpay.com → Settings → API Keys
# Use TEST keys for development (prefix: rzp_test_).
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Exposed to the browser (used by Razorpay checkout.js).
# Must match RAZORPAY_KEY_ID exactly.
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx

# ── Twilio ────────────────────────────────────────────
# Account SID: found on https://console.twilio.com → Dashboard
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# API Key SID + Secret: create under Console → Account → API Keys & Tokens
TWILIO_API_KEY_SID=SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_API_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# The Twilio number to send SMS from (E.164 format, e.g. +12015551234)
TWILIO_FROM_NUMBER=+12015551234
```

### Variable Reference

| Variable                      | Required | Description                                                     |
| ----------------------------- | -------- | --------------------------------------------------------------- |
| `MONGODB_URI`                 | ✅       | MongoDB connection string                                       |
| `NEXTAUTH_SECRET`             | ✅       | Random secret for JWT signing; app throws at startup if missing |
| `NEXTAUTH_URL`                | ✅       | Canonical app URL — must match what the browser hits            |
| `ADMIN_USERNAME`              | ✅       | Username for admin dashboard login                              |
| `ADMIN_PASSWORD`              | ✅       | Password for admin dashboard login                              |
| `RAZORPAY_KEY_ID`             | ✅       | Server-side Razorpay key (also used in HMAC verification)       |
| `RAZORPAY_KEY_SECRET`         | ✅       | Server-side Razorpay secret for HMAC signature verification     |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ✅       | Browser-side key passed to Razorpay checkout.js                 |
| `TWILIO_ACCOUNT_SID`          | ✅       | Twilio account identifier                                       |
| `TWILIO_API_KEY_SID`          | ✅       | Twilio API Key SID (not the account SID)                        |
| `TWILIO_API_KEY_SECRET`       | ✅       | Twilio API Key Secret                                           |
| `TWILIO_FROM_NUMBER`          | ✅       | Sender number in E.164 format                                   |

> **Note:** `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID` must be the same value. The duplication exists because Next.js only exposes variables prefixed with `NEXT_PUBLIC_` to the browser.

---

## Running Locally

```bash
npm run dev
```

Open http://localhost:3000.

- Registration form: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin

To build for production:

```bash
npm run build
npm start
```

---

## Testing the Registration Flow

### Step 1 — Fill the registration form

1. Navigate to http://localhost:3000
2. Fill in all required fields:
   - **Player Name** — any name (2–100 characters)
   - **Player Age** — integer between 1 and 120
   - **Aadhaar Number** — exactly 12 digits (e.g. `123456789012`)
   - **Phone Number** — 10-digit Indian mobile starting with 6–9 (e.g. `9876543210`)
   - **Player Photo** — JPEG, PNG, GIF, or WebP; **under 100 KB**
   - **Area** — select one from the dropdown (auto-seeded on first load)
3. Submit — you should be redirected to `/payment?id=<registrationId>`

### Step 2 — Confirm seed areas appear

On the very first visit to the registration form, the `/api/areas` endpoint checks if the Areas collection is empty. If it is, it inserts: **Karungallur**, **Kolathur**, **Mettur**.

### Step 3 — Verify server-side validation

Test these rejections manually using `curl` or a REST client:

```bash
# Invalid Aadhaar (11 digits)
curl -s -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Test","playerAge":25,"aadhaarNumber":"12345678901","phoneNumber":"9876543210","photoData":"data:image/jpeg;base64,/9j/","area":"000000000000000000000001"}'

# Non-Indian phone (starts with 5)
curl -s -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Test","playerAge":25,"aadhaarNumber":"123456789012","phoneNumber":"5876543210","photoData":"data:image/jpeg;base64,/9j/","area":"000000000000000000000001"}'

# SVG photo (XSS vector)
curl -s -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Test","playerAge":25,"aadhaarNumber":"123456789012","phoneNumber":"9876543210","photoData":"data:image/svg+xml;base64,PHN2Zz4=","area":"000000000000000000000001"}'
```

All three should return HTTP 400 with a descriptive error message.

---

## Testing Razorpay Payment (Test Mode)

### Setup

1. In your Razorpay dashboard (https://dashboard.razorpay.com), make sure you are in **Test Mode** (toggle in the top-left navigation).
2. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` to your test key pair (`rzp_test_...`).

### Test card details

When the Razorpay checkout modal opens, use these test credentials:

| Field       | Value                      |
| ----------- | -------------------------- |
| Card Number | `4111 1111 1111 1111`      |
| Expiry      | Any future date            |
| CVV         | Any 3 digits               |
| OTP         | `1234` (Razorpay test OTP) |

Alternatively, use the **UPI** option and enter `success@razorpay` to simulate a successful payment.

### Verify payment ends in DB

After a successful payment the registration document in MongoDB should have:

```json
{
  "paymentStatus": "paid",
  "razorpayOrderId": "order_xxx",
  "razorpayPaymentId": "pay_xxx",
  "razorpaySignature": "...",
  "smsSent": true
}
```

Check via MongoDB shell or Compass:

```js
db.registrations.findOne({ paymentStatus: "paid" });
```

### Test idempotency (duplicate submission)

Call `/api/payment/verify` a second time with the same payload. The response should be:

```json
{ "success": true, "alreadyProcessed": true }
```

No second SMS will be sent because the `findOneAndUpdate` query requires `paymentStatus: "pending"`.

### Test wrong signature

```bash
curl -s -X POST http://localhost:3000/api/payment/verify \
  -H "Content-Type: application/json" \
  -d '{
    "razorpay_order_id": "order_test123",
    "razorpay_payment_id": "pay_test456",
    "razorpay_signature": "invalidsignature",
    "registrationId": "<valid-objectid>"
  }'
```

Expected: HTTP 400 `{ "error": "Payment signature verification failed" }` — **no DB write occurs**.

---

## Testing the Admin Dashboard

### Login

1. Navigate to http://localhost:3000/admin/login
2. Enter the `ADMIN_USERNAME` and `ADMIN_PASSWORD` from your `.env.local`

### Features to verify

| Feature                                       | Path              |
| --------------------------------------------- | ----------------- |
| Registrations list (masked Aadhaar, no photo) | `/admin`          |
| Area management (create, rename, delete)      | `/admin/areas`    |
| Registration fee management                   | `/admin/settings` |

### Verify 401 on unauthenticated API access

```bash
# Should return JSON 401, NOT an HTML redirect
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/admin/registrations
# Expected output: 401

curl -s http://localhost:3000/api/admin/registrations
# Expected: {"error":"Unauthorized"}
```

### Verify fee takes effect

1. In the admin dashboard → Settings, change the fee to e.g. `500`
2. Start a new registration flow
3. The Razorpay checkout modal should display ₹500

---

## API Reference

### Public endpoints

| Method | Path                        | Description                                               |
| ------ | --------------------------- | --------------------------------------------------------- |
| `GET`  | `/api/areas`                | List areas (seeds Karungallur/Kolathur/Mettur if empty)   |
| `POST` | `/api/register`             | Create pending registration                               |
| `GET`  | `/api/payment/fee`          | Get current registration fee                              |
| `POST` | `/api/payment/create-order` | Create Razorpay order for a pending registration          |
| `POST` | `/api/payment/verify`       | Verify Razorpay HMAC signature and mark registration paid |

### Admin endpoints (require session)

| Method   | Path                       | Description                                       |
| -------- | -------------------------- | ------------------------------------------------- |
| `GET`    | `/api/admin/registrations` | List all registrations (masked Aadhaar, no photo) |
| `GET`    | `/api/admin/areas`         | List areas                                        |
| `POST`   | `/api/admin/areas`         | Create area                                       |
| `PATCH`  | `/api/admin/areas/[id]`    | Rename area                                       |
| `DELETE` | `/api/admin/areas/[id]`    | Delete area                                       |
| `GET`    | `/api/admin/settings`      | Get registration fee                              |
| `PATCH`  | `/api/admin/settings`      | Update registration fee                           |

---

## Edge Case Audit

Static code trace against all specified edge cases (no tests were run).

| #   | Edge Case                                                           | Result  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Photo > 100 KB rejected server-side                                 | ✅ PASS | `register/route.ts` — `MAX_PHOTO_BYTES = 102400`; `calcBase64DecodedSize` computes real byte count; line 76 returns 400 if exceeded                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2   | SVG photo rejected (XSS prevention)                                 | ✅ PASS | `register/route.ts` lines 55–66 — `ALLOWED_PHOTO_PREFIXES` lists only jpeg/jpg/png/gif/webp; `data:image/svg+xml;base64,` is not present → 400                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 3   | Invalid Aadhaar (not 12 digits) rejected                            | ✅ PASS | `register/route.ts` line 8 — `AADHAAR_REGEX = /^[0-9]{12}$/`; tested at line 46 → 400                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 4   | Non-Indian phone rejected                                           | ✅ PASS | `register/route.ts` line 7 — `PHONE_REGEX = /^[6-9][0-9]{9}$/`; tested at line 51 → 400                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 5   | Wrong Razorpay signature returns 400 without DB update              | ✅ PASS | `verify/route.ts` — `verifySignature()` at line 46 runs **before** `connectDB()`; invalid signature returns 400 immediately                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 6   | Verify called twice returns success without duplicate SMS           | ✅ PASS | `verify/route.ts` — `findOneAndUpdate` filter requires `paymentStatus: 'pending'` (line 54); second call finds no match → `updated` is null → returns `{ success: true, alreadyProcessed: true }` without SMS                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 7   | Valid signature but wrong `orderId` (replay attack)                 | ❌ FAIL | `verify/route.ts` lines 53–65 — the `findOneAndUpdate` filter `{ razorpayOrderId: orderId }` correctly prevents any DB write when the orderId doesn't match the registration. However, when the query returns null the route returns **HTTP 200** `{ success: true, alreadyProcessed: true }` regardless of whether the registration was already paid or the orderId was wrong. A replay attempt gets HTTP 200, and `PaymentButton.tsx` (which only checks `!verifyRes.ok`) will redirect the user to the success page even though `paymentStatus` is still `'pending'`. The route should return HTTP 400 when the orderId is mismatched rather than conflating this with the legitimate already-processed case. |
| 8   | Admin route without session returns 401 JSON (not redirect)         | ✅ PASS | `middleware.ts` lines 13–18 — `pathname.startsWith('/api/admin/')` branch returns `NextResponse.json({ error: 'Unauthorized' }, { status: 401 })`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 9   | Area auto-seeds Karungallur, Kolathur, Mettur when collection empty | ✅ PASS | `api/areas/route.ts` lines 5, 12–14 — `countDocuments() === 0` triggers `insertMany` of the three seed areas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### Summary

- **8 / 9 edge cases pass**
- **1 failure** (edge case 7): A replay attack with a valid signature from one registration applied to a different `registrationId` is not stored in the DB, but the server returns HTTP 200 rather than HTTP 400. The fix is to differentiate the null-updated case: if the registration exists and is already paid, return 200; if it exists but the stored `razorpayOrderId` does not match the submitted one, return 400.
