import Coupon from '../models/Coupon.js';

export async function calculateCouponDiscount(code, subtotal) {
  if (!code) return { valid: false, discountAmount: 0, message: 'Coupon code is required.' };

  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
  if (!coupon) {
    return { valid: false, discountAmount: 0, message: 'Invalid or inactive coupon code.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, discountAmount: 0, message: 'This coupon has expired.' };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discountAmount: 0, message: 'Coupon usage limit reached.' };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.min(subtotal, coupon.discountValue);
  }

  return { valid: true, discountAmount, coupon };
}

export async function validateCoupon(req, res, next) {
  try {
    const { code, subtotal } = req.body;
    const result = await calculateCouponDiscount(code, Number(subtotal) || 0);
    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }
    res.json({
      code: result.coupon.code,
      description: result.coupon.description,
      discountAmount: result.discountAmount,
      message: `Coupon ${result.coupon.code} applied! You saved ₹${result.discountAmount}.`,
    });
  } catch (err) {
    next(err);
  }
}

export async function getActiveOffers(_req, res, next) {
  try {
    const offers = await Coupon.find({
      isActive: true,
      expiresAt: { $gt: new Date() },
    })
      .select('code description discountType discountValue minOrderAmount maxDiscountAmount expiresAt')
      .sort({ discountValue: -1 })
      .limit(6);

    res.json({ offers });
  } catch (err) {
    next(err);
  }
}
