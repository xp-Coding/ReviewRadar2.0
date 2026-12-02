import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    initials: { type: String, default: 'US' },
    sessionToken: { type: String, default: '', index: true }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
