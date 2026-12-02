import mongoose from 'mongoose';

const collectionJobSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    appName: { type: String, required: true },
    store: { type: String, required: true },
    collectionMode: {
      type: String,
      enum: ['target_count', 'last_n_days', 'all_retrievable'],
      default: 'target_count'
    },
    targetCount: { type: Number, required: true },
    processedCount: { type: Number, default: 0 },
    matchedCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    dateRange: { type: String, default: 'Last 30 days' },
    status: { type: String, enum: ['COMPLETED', 'CANCELLED'], default: 'COMPLETED' },
    createdAt: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model('CollectionJob', collectionJobSchema);
