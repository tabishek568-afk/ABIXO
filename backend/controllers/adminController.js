import Product from '../models/Product.js';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import Banner from '../models/Banner.js';
import ContactMessage from '../models/ContactMessage.js';
import { saveUploadedImage } from '../config/cloudinary.js';

export async function getDashboardAnalytics(_req, res, next) {
  try {
    const [orders, totalCustomers, totalProducts] = await Promise.all([
      Order.find().sort({ createdAt: -1 }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
    ]);

    const nonCancelled = orders.filter((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingOrders = orders.filter((o) =>
      ['Order Placed', 'Order Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery'].includes(
        o.orderStatus
      )
    ).length;
    const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

    // Daily sales (last 7 days)
    const dailyMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { date: key, label: d.toLocaleDateString('en-IN', { weekday: 'short' }), revenue: 0, orders: 0 });
    }
    for (const o of nonCancelled) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (dailyMap.has(key)) {
        const entry = dailyMap.get(key);
        entry.revenue += o.totalAmount;
        entry.orders += 1;
      }
    }

    // Monthly sales (last 6 months)
    const monthlyMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, {
        month: d.toLocaleDateString('en-IN', { month: 'short' }),
        revenue: 0,
        orders: 0,
      });
    }
    for (const o of nonCancelled) {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap.has(key)) {
        const entry = monthlyMap.get(key);
        entry.revenue += o.totalAmount;
        entry.orders += 1;
      }
    }

    const bestSellingProducts = await Product.find()
      .sort({ popularityScore: -1 })
      .select('name slug category sellingPrice totalStock popularityScore images')
      .limit(5);

    res.json({
      overview: {
        totalRevenue,
        totalOrders: orders.length,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
      },
      dailySales: Array.from(dailyMap.values()),
      monthlySales: Array.from(monthlyMap.values()),
      bestSellingProducts,
      recentOrders: orders.slice(0, 8),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please attach an image file.' });
    const result = await saveUploadedImage(req.file);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const data = req.body;
    const slugBase = (data.slug || data.name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existing = await Product.findOne({ slug: slugBase });
    const slug = existing ? `${slugBase}-${Date.now().toString().slice(-4)}` : slugBase;

    const sizes = data.sizes?.length ? data.sizes : ['S', 'M', 'L', 'XL'];
    const colors = data.colors?.length
      ? data.colors
      : [{ name: 'Obsidian Black', hex: '#090909' }];

    let variants = data.variants;
    if (!variants || variants.length === 0) {
      const defaultStock = Number(data.defaultStock) || 15;
      variants = [];
      for (const c of colors) {
        for (const s of sizes) {
          variants.push({ size: s, color: c.name, stock: defaultStock });
        }
      }
    }

    const product = await Product.create({
      ...data,
      gender: data.gender === 'unisex' ? 'unisex' : 'men',
      slug,
      sizes,
      colors,
      variants,
    });

    res.status(201).json({ product, message: 'Product created successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    Object.assign(product, req.body);
    await product.save();
    res.json({ product, message: 'Product updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { orderStatus: status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders, statuses: ORDER_STATUSES });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { orderStatus, paymentStatus, refundStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (orderStatus && ORDER_STATUSES.includes(orderStatus) && orderStatus !== order.orderStatus) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: note || `Order status updated to ${orderStatus}.`,
      });
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (refundStatus) order.refundStatus = refundStatus;

    await order.save();
    res.json({ order, message: 'Order updated.' });
  } catch (err) {
    next(err);
  }
}

export async function getAllCustomers(_req, res, next) {
  try {
    const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    const orders = await Order.find().select('user customerInfo totalAmount');

    const customers = users.map((u) => {
      const userOrders = orders.filter(
        (o) => o.user?.toString() === u._id.toString() || o.customerInfo.email === u.email
      );
      const totalSpent = userOrders.reduce((s, o) => s + o.totalAmount, 0);
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        isActive: u.isActive,
        orderCount: userOrders.length,
        totalSpent,
        createdAt: u.createdAt,
      };
    });

    res.json({ customers });
  } catch (err) {
    next(err);
  }
}

export async function toggleCustomerStatus(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Customer not found.' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot modify admin account.' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({ user, message: `Customer ${user.isActive ? 'activated' : 'suspended'}.` });
  } catch (err) {
    next(err);
  }
}

export async function getAllCoupons(_req, res, next) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ coupon, message: 'Coupon created.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getAllBannersAdmin(_req, res, next) {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    res.json({ banners });
  } catch (err) {
    next(err);
  }
}

export async function createBanner(req, res, next) {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ banner, message: 'Banner created.' });
  } catch (err) {
    next(err);
  }
}

export async function updateBanner(req, res, next) {
  try {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!banner) return res.status(404).json({ message: 'Banner not found.' });
    res.json({ banner, message: 'Banner updated.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteBanner(req, res, next) {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getContactMessages(_req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

export async function resolveContactMessage(req, res, next) {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || 'Resolved' },
      { new: true }
    );
    res.json({ messageItem: msg });
  } catch (err) {
    next(err);
  }
}
