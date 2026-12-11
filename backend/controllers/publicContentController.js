import Banner from '../models/Banner.js';
import Newsletter from '../models/Newsletter.js';
import ContactMessage from '../models/ContactMessage.js';

export async function getPublicBanners(_req, res, next) {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ order: 1 });
    res.json({ banners });
  } catch (err) {
    next(err);
  }
}

export async function subscribeNewsletter(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const existing = await Newsletter.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.json({ message: 'You are already on the ABIXO VIP list.' });
    }

    await Newsletter.create({ email: email.toLowerCase() });
    res.status(201).json({
      message: 'Welcome to ABIXO. Check your inbox for early drop access & 10% off (ABIXO10).',
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, subject, orderId, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All required fields must be filled.' });
    }

    const ticket = await ContactMessage.create({
      name,
      email,
      subject,
      orderId: orderId || '',
      message,
    });

    res.status(201).json({
      ticket,
      message: 'Your message has been received. Our concierge team replies within 4 business hours.',
    });
  } catch (err) {
    next(err);
  }
}
