import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import { authMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import commitmentRoutes from './routes/commitmentRoutes.js';
import checkInRoutes from './routes/checkInRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import metricRoutes from './routes/metricRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '2mb' }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'commitfit-api' });
});

app.use('/v1/auth', authRoutes);
app.use('/v1', authMiddleware);
app.use('/v1/commitments', commitmentRoutes);
app.use('/v1/checkins', checkInRoutes);
app.use('/v1/payments', paymentRoutes);
app.use('/v1/metrics', metricRoutes);
app.use('/v1/admin', adminRoutes);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`CommitFit API listening on ${config.port}`);
});
