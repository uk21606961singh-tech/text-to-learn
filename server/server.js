import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import api from './routes/api.js';
import { auth } from './middlewares/auth.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', auth, api);
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status < 500 ? err.message : 'Something went wrong. Please try again.' });
});

await connectDB();
app.listen(process.env.PORT || 5000, () => console.log('API running'));
