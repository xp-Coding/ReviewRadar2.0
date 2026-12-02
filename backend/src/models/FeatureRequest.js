import mongoose from 'mongoose';

const featureRequestSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    requestedCount: { type: Number, default: 1 },
    category: { type: String, default: 'Product Roadmap' },
    priority: { type: String, default: 'Medium Priority' },
    sampleReview: { type: String, default: '' },
    appId: { type: String, required: true },
    status: {
      type: String,
      enum: ['under_review', 'planned', 'in_progress', 'shipped'],
      default: 'under_review'
    },
    userUpvoted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model('FeatureRequest', featureRequestSchema);
