// routes/esewa.routes.js
import express from 'express';
import crypto from 'crypto';
import Order from '../models/Order.js';

const router = express.Router();

// ─── CONFIG (eSewa UAT test credentials) ──────────────────────────────────────
const ESEWA_CONFIG = {
  merchantCode: 'EPAYTEST',
  secretKey: '8gBm/:&EnhH.1/q',
  paymentUrl: 'https://uat.esewa.com.np/epay/main',
  verifyUrl: 'https://uat.esewa.com.np/api/epay/transaction/status/',

  // For PRODUCTION replace with your live merchant credentials:
  // merchantCode: 'YOUR_LIVE_MERCHANT_CODE',
  // secretKey: 'YOUR_LIVE_SECRET_KEY',
  // paymentUrl: 'https://epay.esewa.com.np/api/epay/main/v2/form',
  // verifyUrl: 'https://epay.esewa.com.np/api/epay/transaction/status/',
};

function generateSignature(message, secret) {
  return crypto.createHmac('sha256', secret).update(message).digest('base64');
}

// POST /api/esewa/initiate
// Body: { orderId, totalAmount, taxAmount }
router.post('/initiate', async (req, res) => {
  try {
    const { orderId, totalAmount, taxAmount = 0, productName = 'Mitho Garden Order' } = req.body;

    if (!orderId || !totalAmount) {
      return res.status(400).json({ success: false, message: 'orderId and totalAmount are required' });
    }

    const transactionUuid = `${orderId}-${Date.now()}`;
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${ESEWA_CONFIG.merchantCode}`;
    const signature = generateSignature(message, ESEWA_CONFIG.secretKey);

    await Order.findByIdAndUpdate(orderId, { transactionUuid, paymentStatus: 'pending', paymentMethod: 'esewa' });

    return res.json({
      success: true,
      paymentData: {
        amount: totalAmount - taxAmount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: ESEWA_CONFIG.merchantCode,
        product_service_charge: 0,
        product_delivery_charge: 0,
        success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
        failure_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/failure`,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature,
      },
      paymentUrl: ESEWA_CONFIG.paymentUrl,
    });
  } catch (err) {
    console.error('eSewa initiate error:', err);
    return res.status(500).json({ success: false, message: 'Payment initiation failed' });
  }
});

// POST /api/esewa/verify
// Body: { data } — base64 encoded response from eSewa success redirect
router.post('/verify', async (req, res) => {
  try {
    const { data } = req.body;
    if (!data) return res.status(400).json({ success: false, message: 'No data provided' });

    const decoded = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));

    const {
      transaction_uuid,
      total_amount,
      transaction_code,
      signed_field_names,
      signature: receivedSignature,
    } = decoded;

    const fields = signed_field_names.split(',');
    const message = fields.map(f => `${f}=${decoded[f]}`).join(',');
    const expectedSignature = generateSignature(message, ESEWA_CONFIG.secretKey);

    if (expectedSignature !== receivedSignature) {
      return res.status(400).json({ success: false, message: 'Signature mismatch — payment tampered' });
    }

    const orderId = transaction_uuid.split('-')[0];
    const verifyRes = await fetch(
      `${ESEWA_CONFIG.verifyUrl}?product_code=${ESEWA_CONFIG.merchantCode}&transaction_uuid=${transaction_uuid}&total_amount=${total_amount}`
    );
    const verifyData = await verifyRes.json();

    if (verifyData.status !== 'COMPLETE') {
      return res.status(400).json({ success: false, message: 'Payment not completed', details: verifyData });
    }

    await Order.findByIdAndUpdate(orderId, {
      paymentStatus: 'paid',
      transactionCode: transaction_code,
      transactionUuid: transaction_uuid,
      paidAt: new Date(),
      status: 'confirmed'
    });

    return res.json({ success: true, message: 'Payment verified successfully', transactionCode: transaction_code, orderId });
  } catch (err) {
    console.error('eSewa verify error:', err);
    return res.status(500).json({ success: false, message: 'Payment verification failed' });
  }
});

export default router;
