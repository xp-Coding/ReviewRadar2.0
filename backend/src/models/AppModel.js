import mongoose from 'mongoose';

const appSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    store: { type: String, enum: ['Google Play', 'Apple App Store'], required: true },
    storeUrl: { type: String, required: true, trim: true },
    category: { type: String, default: 'Productivity' },
    currentVersion: { type: String, default: 'v1.0.0' },
    developer: { type: String, default: 'Workspace Team' },
    color: { type: String, default: '#E0E7FF' },
    initials: { type: String, default: 'AP' },
    createdAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('AppModel', appSchema);
