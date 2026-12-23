import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.js';
import registrationRoutes from './routes/registrations.js';
import exhibitorRoutes from './routes/exhibitor.js';
import entryRoutes from './routes/entry.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;

app.use(cors(CLIENT_ORIGIN ? { origin: CLIENT_ORIGIN } : undefined));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'API server is running' });
});

app.use('/api/health', healthRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/exhibitor', exhibitorRoutes);
app.use('/api/entry', entryRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
