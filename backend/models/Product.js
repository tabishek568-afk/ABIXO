import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 10 },
    sku: { type: String, trim: true },
  },
  { _id: false }
);

const colorOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, default: 'ABIXO Streetwear' },
    color: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    fabricDetails: {
      type: String,
      default: '100% Heavyweight Combed Organic Cotton · 280 GSM · Pre-shrunk',
    },
    fitDetails: {
      type: String,
      default: 'Boxy American Streetwear Fit. Model is 6\'1" wearing size L.',
    },
    gender: {
      type: String,
      enum: ['men', 'unisex'],
      default: 'men',
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    collections: [
      {
        type: String,
        trim: true,
      },
    ],
    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    images: [imageSchema],
    colors: [colorOptionSchema],
    sizes: [
      {
        type: String,
        trim: true,
      },
    ],
    variants: [variantSchema],
    totalStock: {
      type: Number,
      default: 0,
    },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isLimitedEdition: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8 },
    numReviews: { type: Number, default: 0 },
    popularityScore: { type: Number, default: 100 },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.originalPrice > 0 && this.sellingPrice <= this.originalPrice) {
    this.discountPercentage = Math.round(
      ((this.originalPrice - this.sellingPrice) / this.originalPrice) * 100
    );
  } else {
    this.discountPercentage = 0;
  }

  if (this.variants && this.variants.length > 0) {
    this.totalStock = this.variants.reduce((acc, v) => acc + Math.max(0, v.stock || 0), 0);
  }

  if (!this.seo?.metaTitle) {
    this.seo = {
      metaTitle: `${this.name} | ABIXO Official Store`,
      metaDescription: this.description.slice(0, 155),
    };
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
