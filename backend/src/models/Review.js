import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    dedupKey: { type: String, required: true, unique: true, index: true },
    appId: { type: String, required: true, index: true },
    appName: { type: String, required: true },
    store: { type: String, required: true },
    author: { type: String, default: 'Anonymous' },
    rating: { type: Number, min: 1, max: 5, required: true },
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'], required: true },
    category: { type: String, default: 'ui' },
    version: { type: String, default: 'v1.0.0' },
    date: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['new', 'triaged', 'in_progress', 'resolved'], default: 'new' },
    tags: { type: [String], default: [] },
    teamNote: { type: String, default: '' },
    replyDraft: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
