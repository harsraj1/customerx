import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { initDatabase, turso } from './config/database.js';  // Import new DB

import { registerRoutes } from './routes/index.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { env } from './config/env.js';

const app = express();

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true
}));

app.use(express.json());
app.use(requestLogger);

// Initialize database on startup
initDatabase().catch(console.error);

registerRoutes(app);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log(`CustomerX Backend running on http://localhost:${PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Frontend URL: ${env.FRONTEND_URL}`);
});

export default app;
