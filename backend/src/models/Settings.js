import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    displayName: { type: String, default: 'Alex Chen' },
    email: { type: String, default: 'alex.chen@productpulse.io' },
    initials: { type: String, default: 'AC' },
    defaultDateRange: { type: String, default: '90d' },
    defaultAppId: { type: String, default: 'all' },
    pageSize: { type: Number, default: 10 },
    theme: { type: String, enum: ['system', 'light', 'dark'], default: 'system' }
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);
