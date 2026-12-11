import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { generateOrderId } from '../utils/generateOrderId.js';
import { calculateCouponDiscount } from './couponController.js';
import { sendEmail } from '../utils/sendEmail.js';

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;

export async function createOrder(req, res, next) {
  try {
    const { customerInfo, shippingAddress, items, couponCode, paymentMethod } = req.body;

    if (!customerInfo?.fullName || !customerInfo?.email || !customerInfo?.phone) {
      return res.status(400).json({ message: 'Customer full name, email, and mobile number are required.' });
    }
    if (
      !shippingAddress?.addressLine ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({ message: 'Complete delivery address and pincode are required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your shopping bag is empty.' });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId || item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.name || item.productId}` });
      }

      const qty = Math.max(1, Number(item.quantity) || 1);
      const variant = product.variants?.find(
        (v) =>
          v.size.toLowerCase() === String(item.size).toLowerCase() &&
          v.color.toLowerCase() === String(item.color).toLowerCase()
      );

      if (variant) {
        if (variant.stock < qty) {
          return res.status(400).json({
            message: `Insufficient stock for ${product.name} (${item.color}, ${item.size}). Only ${variant.stock} left.`,
          });
        }
        variant.stock -= qty;
      } else if (product.totalStock < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}.` });
      }

      product.popularityScore += qty * 2;
      await product.save();

      subtotal += product.sellingPrice * qty;
      verifiedItems.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: item.image || product.images?.[0]?.url || '/images/placeholder.jpg',
        size: item.size,
        color: item.color,
        quantity: qty,
        price: product.sellingPrice,
      });
    }

    let discountAmount = 0;
    let appliedCoupon = '';
    if (couponCode) {
      const couponCheck = await calculateCouponDiscount(couponCode, subtotal);
      if (!couponCheck.valid) {
        return res.status(400).json({ message: couponCheck.message });
      }
      discountAmount = couponCheck.discountAmount;
      appliedCoupon = couponCheck.coupon.code;
      await Coupon.updateOne({ _id: couponCheck.coupon._id }, { $inc: { usedCount: 1 } });
    }

    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const shippingCharge = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const totalAmount = afterDiscount + shippingCharge;

    const orderId = generateOrderId();
    const isCOD = paymentMethod === 'Cash on Delivery';

    const order = await Order.create({
      orderId,
      user: req.user?._id || undefined,
      customerInfo: {
        fullName: customerInfo.fullName.trim(),
        email: customerInfo.email.toLowerCase().trim(),
        phone: customerInfo.phone.trim(),
      },
      shippingAddress: {
        addressLine: shippingAddress.addressLine.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        country: shippingAddress.country?.trim() || 'India',
        pincode: shippingAddress.pincode.trim(),
      },
      items: verifiedItems,
      subtotal,
      discountAmount,
      couponCode: appliedCoupon,
      shippingCharge,
      totalAmount,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: 'Pending',
      orderStatus: isCOD ? 'Order Confirmed' : 'Order Placed',
      statusHistory: [
        {
          status: 'Order Placed',
          note: 'Order received by ABIXO Store.',
        },
        ...(isCOD
          ? [
              {
                status: 'Order Confirmed',
                note: 'Cash on Delivery order confirmed.',
              },
            ]
          : []),
      ],
    });

    if (isCOD) {
      await sendEmail({
        to: order.customerInfo.email,
        subject: `ABIXO Order Confirmed — ${order.orderId}`,
        text: `Thank you ${order.customerInfo.fullName}! Your ABIXO order ${order.orderId} for ₹${order.totalAmount} is confirmed.`,
      });
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { 'customerInfo.email': req.user.email }],
    }).sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function trackOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    const { email } = req.query;

    const order = await Order.findOne({ orderId: orderId.trim().toUpperCase() });
    if (!order) {
      return res.status(404).json({ message: 'No order found with that Order ID.' });
    }

    const isOwner =
      req.user &&
      (req.user.role === 'admin' ||
        order.user?.toString() === req.user._id.toString() ||
        order.customerInfo.email === req.user.email);

    if (!isOwner && email && order.customerInfo.email !== email.toLowerCase().trim()) {
      return res.status(403).json({ message: 'Email does not match this Order ID.' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function cancelMyOrder(req, res, next) {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const isOwner =
      order.user?.toString() === req.user._id.toString() ||
      order.customerInfo.email === req.user.email ||
      req.user.role === 'admin';

    if (!isOwner) return res.status(403).json({ message: 'Not authorized to cancel this order.' });

    if (!['Order Placed', 'Order Confirmed', 'Processing'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Order cannot be cancelled once it is ${order.orderStatus}.`,
      });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants?.find(
          (v) => v.size === item.size && v.color === item.color
        );
        if (variant) variant.stock += item.quantity;
        await product.save();
      }
    }

    order.orderStatus = 'Cancelled';
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    if (order.paymentStatus === 'Paid') {
      order.refundStatus = 'Requested';
    }
    order.statusHistory.push({
      status: 'Cancelled',
      note: order.cancellationReason,
    });

    await order.save();
    res.json({ order, message: 'Order cancelled successfully.' });
  } catch (err) {
    next(err);
  }
}
