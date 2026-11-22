import { drizzle as drizzleNeonHttp } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/portfolio_db';

// Adaptive database client:
// Automatically uses the fetch-based HTTP Neon driver in serverless cloud (fast, resilient, no WebSocket CLI issues),
// and postgres-js driver when running in local Docker or standalone VPS.
export const db = connectionString.includes('neon.tech')
  ? drizzleNeonHttp(neon(connectionString), { schema })
  : drizzlePg(postgres(connectionString), { schema });
