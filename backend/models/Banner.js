import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    tagline: { type: String, default: 'ABIXO' },
    image: { type: String, required: true },
    ctaText: { type: String, default: 'SHOP NOW' },
    ctaLink: { type: String, default: '/shop' },
    secondaryCtaText: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' },
    placement: {
      type: String,
      enum: ['hero', 'editorial', 'promo'],
      default: 'hero',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);
