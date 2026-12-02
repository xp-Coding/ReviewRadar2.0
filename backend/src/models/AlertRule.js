import mongoose from 'mongoose';

const alertRuleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    dedupKey: { type: String, sparse: true, unique: true },
    name: { type: String, required: true, trim: true },
    appId: { type: String, default: 'all' },
    metric: {
      type: String,
      enum: [
        'crash_count',
        'billing_count',
        'negative_pct',
        'avg_rating_below',
        'critical_surge',
        'function_hotspot'
      ],
      required: true
    },
    threshold: { type: Number, required: true },
    severity: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'high' },
    enabled: { type: Boolean, default: true },
    acknowledged: { type: Boolean, default: false },
    channel: { type: String, default: 'In-App & Slack Digest' },
    source: { type: String, enum: ['manual', 'auto'], default: 'manual' },
    focusArea: { type: String, default: '' },
    fixAction: { type: String, default: '' },
    evidenceCount: { type: Number, default: 0 },
    sampleIssue: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('AlertRule', alertRuleSchema);
