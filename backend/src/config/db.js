import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reviewradar';

  // Ensure SRV/TXT lookups for mongodb+srv:// succeed even if local Windows DNS times out
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  await mongoose.connect(uri, {
    dbName: 'reviewradar',
    serverSelectionTimeoutMS: 10000
  });
  console.log(`MongoDB connected: ${mongoose.connection.host} (db: ${mongoose.connection.name})`);
}
