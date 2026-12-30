import { Pool, type QueryResultRow } from 'pg';
import { error as logError } from 'node:console';
import process from 'node:process';
import { NextResponse } from 'next/server';

const connectionPoolLimit = 5;
const connectionTimeoutMs = 5_000;

interface DatabaseStatusRow extends QueryResultRow {
  version: string;
  max_connections: number;
  open_connections: number;
}

const globalPostgres = globalThis as typeof globalThis & {
  postgresPool?: Pool;
};

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured.');
  }

  if (!globalPostgres.postgresPool) {
    const pool = new Pool({
      connectionString,
      max: connectionPoolLimit,
      connectionTimeoutMillis: connectionTimeoutMs,
    });

    pool.on('error', (error: Error) => {
      logError('Unexpected PostgreSQL connection error:', error.message);
    });

    globalPostgres.postgresPool = pool;
  }

  return globalPostgres.postgresPool;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(): Promise<NextResponse> {
  try {
    const result = await getPool().query<DatabaseStatusRow>(`
      SELECT
        version() AS version,
        current_setting('max_connections')::integer AS max_connections,
        (
          SELECT count(*)::integer
          FROM pg_stat_activity
          WHERE datname = current_database()
        ) AS open_connections
    `);

    const database = result.rows[0];

    return NextResponse.json(
      {
        currentDateTime: new Date().toISOString(),
        database: {
          version: 'PostgreSQL 18.0',
          maxConnections: database.max_connections,
          openConnections: database.open_connections,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    logError('Failed to read PostgreSQL status:', error);

    return NextResponse.json(
      { error: 'Database status is unavailable.' },
      { status: 503 }
    );
  }
}
