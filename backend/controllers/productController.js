import Product from '../models/Product.js';
import Review from '../models/Review.js';

export async function getProducts(req, res, next) {
  try {
    const {
      gender,
      category,
      collection,
      size,
      color,
      minPrice,
      maxPrice,
      inStock,
      search,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { gender: { $ne: 'women' } };

    if (gender && ['men', 'unisex'].includes(gender.toLowerCase())) {
      const g = gender.toLowerCase();
      filter.gender = g === 'unisex' ? 'unisex' : { $in: ['men', 'unisex'] };
    }

    if (category && category !== 'all') {
      const groupMap = {
        't-shirts': ['Oversized T-Shirts', 'Regular T-Shirts', 'Polo T-Shirts', 'T-Shirts'],
        shirts: ['Casual Shirts', 'Formal Shirts', 'Shirts'],
        pants: ['Cargo Pants', 'Formal Pants', 'Pants'],
      };
      const rawCats = category.split(',').map((c) => c.trim());
      const expanded = rawCats.flatMap((c) => groupMap[c.toLowerCase()] || [c]);
      const cats = expanded.map((c) => new RegExp(`^${c}$`, 'i'));
      filter.category = { $in: cats };
    }

    if (collection && collection !== 'all') {
      const col = collection.toLowerCase();
      if (col === 'new arrivals' || col === 'new-arrivals') {
        filter.$or = [{ isNewArrival: true }, { collections: /new arrivals/i }];
      } else if (col === 'best sellers' || col === 'best-sellers') {
        filter.$or = [{ isBestSeller: true }, { collections: /best sellers/i }];
      } else if (col === 'trending') {
        filter.$or = [{ isTrending: true }, { collections: /trending/i }];
      } else if (col === 'limited edition' || col === 'limited-edition') {
        filter.$or = [{ isLimitedEdition: true }, { collections: /limited edition/i }];
      } else if (col === 'sale') {
        filter.discountPercentage = { $gt: 0 };
      } else {
        filter.collections = { $regex: new RegExp(collection, 'i') };
      }
    }

    if (size) {
      const sizes = size.split(',').map((s) => s.trim().toUpperCase());
      filter.sizes = { $in: sizes };
    }

    if (color) {
      const colors = color.split(',').map((c) => new RegExp(c.trim(), 'i'));
      filter['colors.name'] = { $in: colors };
    }

    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.sellingPrice.$lte = Number(maxPrice);
    }

    if (inStock === 'true') {
      filter.totalStock = { $gt: 0 };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ name: regex }, { category: regex }, { description: regex }, { collections: regex }],
      });
    }

    const sortMap = {
      newest: { isNewArrival: -1, createdAt: -1 },
      best_selling: { isBestSeller: -1, popularityScore: -1 },
      popularity: { popularityScore: -1, rating: -1 },
      price_asc: { sellingPrice: 1 },
      price_desc: { sellingPrice: -1 },
      discount: { discountPercentage: -1 },
    };

    const sortObj = sortMap[sort] || sortMap.newest;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSearchSuggestions(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      const trending = await Product.find({ isTrending: true, gender: { $ne: 'women' } })
        .select('name slug sellingPrice originalPrice images category')
        .limit(5);
      return res.json({ products: trending, categories: [] });
    }

    const regex = new RegExp(q, 'i');
    const products = await Product.find({
      gender: { $ne: 'women' },
      $or: [{ name: regex }, { category: regex }, { collections: regex }],
    })
      .select('name slug sellingPrice originalPrice discountPercentage images category gender')
      .limit(6);

    const categories = [...new Set(products.map((p) => p.category))];
    res.json({ products, categories });
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug, gender: { $ne: 'women' } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [reviews, relatedProducts] = await Promise.all([
      Review.find({ product: product._id }).sort({ createdAt: -1 }),
      Product.find({
        _id: { $ne: product._id },
        gender: { $ne: 'women' },
        $or: [{ category: product.category }, { gender: product.gender }],
      })
        .sort({ popularityScore: -1 })
        .limit(4),
    ]);

    res.json({ product, reviews, relatedProducts });
  } catch (err) {
    next(err);
  }
}

export async function addProductReview(req, res, next) {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and review comment are required.' });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      userName: req.user.name,
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title?.trim() || 'Verified Review',
      comment: comment.trim(),
      verifiedPurchase: true,
    });

    const allReviews = await Review.find({ product: product._id });
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    product.numReviews = allReviews.length;
    product.rating = Number(avg.toFixed(1));
    await product.save();

    res.status(201).json({ review, rating: product.rating, numReviews: product.numReviews });
  } catch (err) {
    next(err);
  }
}

export async function checkDeliveryPincode(req, res) {
  const code = (req.params.code || '').trim();
  const isIndia = /^[1-9][0-9]{5}$/.test(code);
  const isUS = /^[0-9]{5}$/.test(code);

  if (!isIndia && !isUS) {
    return res.status(400).json({
      serviceable: false,
      message: 'Enter a valid 6-digit India pincode or 5-digit US ZIP code.',
    });
  }

  if (isUS) {
    return res.json({
      serviceable: true,
      country: 'United States',
      estimatedDays: '5–7 business days',
      codAvailable: false,
      expressAvailable: true,
      message: 'International Express Shipping available to US ZIP ' + code + ' (5–7 business days).',
    });
  }

  const metroPrefix = ['11', '40', '56', '50', '60', '70', '38', '41'].includes(code.slice(0, 2));
  return res.json({
    serviceable: true,
    country: 'India',
    estimatedDays: metroPrefix ? '2–3 business days' : '4–5 business days',
    codAvailable: true,
    expressAvailable: metroPrefix,
    message: metroPrefix
      ? `Express Dispatch available for ${code} · Estimated delivery in 2–3 business days · Cash on Delivery available.`
      : `Standard Delivery available for ${code} · Estimated delivery in 4–5 business days · Cash on Delivery available.`,
  });
}
