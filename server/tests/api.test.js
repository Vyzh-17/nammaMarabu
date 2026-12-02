require('dotenv').config();
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const http = require('node:http');
const { createApp } = require('../index');
const { analyzeAndTranslateListing } = require('../services/aiService');
const { validateGovernmentCard } = require('../services/govIdService');
const { verifyRazorpaySignature } = require('../services/razorpayService');

async function runTests() {
  // 1. Test AI Language Detection & Translation Review Pipeline
  const tamilAnalysis = await analyzeAndTranslateListing({
    name: 'கையால் செய்யப்பட்ட மண் பானை',
    description: 'இயற்கை களிமண்ணால் செய்யப்பட்ட பாரம்பரிய தண்ணீர் பானை',
    sourceLanguage: 'auto',
    targetLanguages: ['en'],
  });
  assert.equal(tamilAnalysis.sourceLanguage, 'ta');
  assert.ok(tamilAnalysis.translations.en.name.toLowerCase().includes('pot'));

  // 2. Test Government Artisan Card Validation & Masking/Hashing
  const card = validateGovernmentCard({
    cardScheme: 'PAHCHAN',
    cardNumber: 'PAH-TN-2025-88412',
  });
  assert.equal(card.valid, true);
  assert.ok(card.cardNumberMasked.includes('•'));
  assert.equal(card.cardNumberHash.length, 64);

  // 3. Test Razorpay HMAC Signature Verification
  const prevId = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_sample';
  process.env.RAZORPAY_KEY_SECRET = 'secret_test_key_123';

  const rzpOrderId = 'order_Test123';
  const rzpPayId = 'pay_Test456';
  const validSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${rzpOrderId}|${rzpPayId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPayId,
      razorpaySignature: validSig,
    }),
    true
  );
  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPayId,
      razorpaySignature: 'tampered_signature',
    }),
    false
  );

  process.env.RAZORPAY_KEY_ID = prevId;
  process.env.RAZORPAY_KEY_SECRET = prevSecret;

  // 4. Test Express App Health & RBAC Protected Endpoints
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.database, 'Supabase PostgreSQL + PostGIS');

    // Protected endpoints must reject unauthenticated callers
    const adminRes = await fetch(`${baseUrl}/api/admin/analytics`);
    assert.ok([401, 503].includes(adminRes.status));

    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.ok([401, 503].includes(cartRes.status));

    console.log('ALL SUPABASE / RAZORPAY / AI / RBAC TESTS PASSED!');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('Tests failed:', err);
  process.exit(1);
});
