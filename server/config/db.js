import dns from 'node:dns';
import mongoose from 'mongoose';

dns.setServers(['8.8.8.8', '1.1.1.1']); // use Google and Cloudflare DNS

export const connectDB = () => mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ttl');