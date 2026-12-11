import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import { sendEmail } from '../utils/sendEmail.js';

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return {
    instance: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

export async function getPaymentConfig(_req, res) {
  const rz = getRazorpayInstance();
  res.json({
    razorpayConfigured: Boolean(rz),
    keyId: rz ? rz.keyId : null,
    currency: 'INR',
    mode: rz ? 'razorpay_test_or_live' : 'sandbox_dev_fallback',
  });
}

export async function createRazorpayOrder(req, res, next) {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ orderId });
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const rz = getRazorpayInstance();
    if (!rz) {
      const simulatedOrderId = `order_dev_${Date.now()}`;
      order.paymentDetails.razorpayOrderId = simulatedOrderId;
      order.paymentDetails.gateway = 'sandbox_dev';
      await order.save();

      return res.json({
        sandboxMode: true,
        razorpayOrderId: simulatedOrderId,
        amount: Math.round(order.totalAmount * 100),
        currency: 'INR',
        orderId: order.orderId,
        message: 'Razorpay keys not configured in .env. Using development test payment flow.',
      });
    }

    const rzpOrder = await rz.instance.orders.create({
      amount: Math.round(order.totalAmount * 100),
      currency: 'INR',
      receipt: order.orderId,
      notes: {
        abixoOrderId: order.orderId,
        customerEmail: order.customerInfo.email,
      },
    });

    order.paymentDetails.razorpayOrderId = rzpOrder.id;
    order.paymentDetails.gateway = 'razorpay';
    await order.save();

    res.json({
      sandboxMode: false,
      keyId: rz.keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderId: order.orderId,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyRazorpayPayment(req, res, next) {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      sandboxConfirm,
    } = req.body;

    const order = await Order.findOne({ orderId });
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const rz = getRazorpayInstance();

    if (rz && !sandboxConfirm) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: 'Missing Razorpay verification fields.' });
      }
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', rz.keySecret)
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        order.paymentStatus = 'Failed';
        await order.save();
        return res.status(400).json({ message: 'Payment signature verification failed.' });
      }

      order.paymentDetails.razorpayPaymentId = razorpay_payment_id;
      order.paymentDetails.razorpaySignature = razorpay_signature;
    } else if (!rz && sandboxConfirm) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ message: 'Sandbox payment confirmation is disabled in production.' });
      }
      order.paymentDetails.razorpayPaymentId = `pay_dev_${Date.now()}`;
    } else {
      return res.status(400).json({ message: 'Invalid payment verification request.' });
    }

    order.paymentStatus = 'Paid';
    order.paymentDetails.paidAt = new Date();
    order.orderStatus = 'Order Confirmed';
    order.statusHistory.push({
      status: 'Order Confirmed',
      note: `Payment verified via ${order.paymentMethod} (${order.paymentDetails.razorpayPaymentId}).`,
    });

    await order.save();

    await sendEmail({
      to: order.customerInfo.email,
      subject: `ABIXO Payment Verified & Order Confirmed — ${order.orderId}`,
      text: `Hi ${order.customerInfo.fullName},\n\nYour payment of ₹${order.totalAmount} for order ${order.orderId} is verified. We are preparing your order.`,
    });

    res.json({ verified: true, order });
  } catch (err) {
    next(err);
  }
}
