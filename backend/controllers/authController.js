import crypto from 'crypto';
import User from '../models/User.js';
import { signToken } from '../middleware/authMiddleware.js';
import { sendEmail } from '../utils/sendEmail.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    createdAt: user.createdAt,
  };
}

export async function registerUser(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone?.trim() || '',
      role: 'customer',
    });

    await sendEmail({
      to: user.email,
      subject: 'Welcome to ABIXO — Wear Confidence. Live Different.',
      text: `Hi ${user.name},\n\nWelcome to ABIXO. Your account is ready. Use code ABIXO10 for 10% off your first order.`,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('wishlist');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated.' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, phone, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (email && email.toLowerCase() !== user.email) {
      const taken = await User.findOne({ email: email.toLowerCase() });
      if (taken) return res.status(409).json({ message: 'Email is already in use.' });
      user.email = email.toLowerCase().trim();
    }
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();
    const updated = await User.findById(user._id).populate('wishlist');
    res.json({ user: sanitizeUser(updated), message: 'Profile updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function addAddress(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    const { label, fullName, phone, addressLine, city, state, country, pincode, isDefault } = req.body;

    if (!fullName || !phone || !addressLine || !city || !state || !pincode) {
      return res.status(400).json({ message: 'All address fields are required.' });
    }

    if (isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push({
      label: label || 'Home',
      fullName,
      phone,
      addressLine,
      city,
      state,
      country: country || 'India',
      pincode,
      isDefault: Boolean(isDefault || user.addresses.length === 0),
    });

    await user.save();
    res.status(201).json({ addresses: user.addresses, message: 'Address saved.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.json({ addresses: user.addresses, message: 'Address removed.' });
  } catch (err) {
    next(err);
  }
}

export async function toggleWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }

    await user.save();
    const populated = await User.findById(user._id).populate('wishlist');
    res.json({
      wishlist: populated.wishlist,
      added: !exists,
      message: !exists ? 'Added to wishlist' : 'Removed from wishlist',
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Please enter your email address.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    const rawToken = user.createResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/auth?mode=reset&token=${rawToken}`;

    const mailResult = await sendEmail({
      to: user.email,
      subject: 'ABIXO Password Reset Request',
      text: `Reset your ABIXO password using this link (valid for 30 minutes): ${resetUrl}`,
    });

    const response = {
      message: 'Password reset instructions sent to your email.',
    };

    if (mailResult.preview && process.env.NODE_ENV !== 'production') {
      response.devResetToken = rawToken;
      response.devNote = 'SMTP not configured — use this development reset token to test password reset.';
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Reset token and new password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'Password has been reset successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
}
